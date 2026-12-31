# Longitudinal Worldview Evolution, Personal-Growth Turning Points & Stated-vs-Revealed-Preference Ledger (Ring 3B — *Paper VII*, `P6.05`)

> **Compliance & Epistemic Banner (Goldwater Rule, Anti-Doxxing, Epistemic Neutrality & Non-Investment-Advice Notice)**:
> This monograph is strictly **public-record, non-clinical, academic economic and institutional research** prepared for *Paper VII* (*Figures Behind*). All `81` longitudinal shift records in [stance-shifts.jsonl](../../data/people/stance-shifts.jsonl) (expanded from `68` initial `P6.05` rows in Wave 1 to **`59 / 59 = 100.0%`** figure coverage!) compare **dated earlier public statements, charters, or filings** against **subsequent dated public revisions or verifiable operational, governance, financial, or regulatory actions**, anchored by `>= 2` unique canonical `source_ids` per shift (`81 / 81 = 100.0%` carrying at least one byte-verified SHA-256 primary source, `76 / 81` with every cited source SHA-verified).
> - **Goldwater Rule & Anti-Doxxing**: Zero armchair clinical/medical diagnoses, zero psychological motive imputation, zero private contact details, and zero residential PII appear in `stance-shifts.jsonl` or this monograph (mechanically enforced by Validator Pass `4au`).
> - **Epistemic Neutrality & Zero Ad Hominem**: Alignment labels (`consistent`, `evolved_openly`, `reversed_or_diverged`) encode strictly **observable public-record behavior** — never bad faith, hypocrisy, or personal virtue. No composite per-person or cross-topic hypocrisy index is computed (`pooledCrossTopicHypocrisyScore: null`).
> - **Non-Investment-Advice Rule**: Corporate governance, SBC-adjusted cash-flow, Form 4 retention, and structured-financing links are academic research grounded in SEC filings and public disclosures — never investment, trading, or legal advice.
> - **Cross-Step Linkage Note**: All `59` `data/people/figures.yaml` nodes (`59/59` individual dossiers under [`./README.md`](./README.md)), `117` `data/people/relationships.jsonl` edges, `346` `data/registries/orgs.yaml` nodes, and `8` `data/synthesis/mechanisms.yaml` records (`mech-founder-concentration-governance-drift` updated in Wave 3) are reconciled live. Individual agency vs. structural determinism synthesis is complete at [`agency-vs-structure-synthesis.md`](./agency-vs-structure-synthesis.md).

---

## 1. Live `2026-12` Verification Log & Operational Rubric

### Operational Alignment Definitions
| Label | Behavioral Public-Record Criterion | Zero Motive Imputation |
| :--- | :--- | :--- |
| **`consistent`** | Earlier public thesis aligns with subsequent multi-year revealed capital allocation, licensing releases, governance structure, or regulatory actions across `>= 1` structural cycle. | Does not assume altruism — commercial consistency is frequently incentive-aligned. |
| **`evolved_openly`** | Principal explicitly and publicly acknowledged revising a prior view in dated lectures, essays, resignations, or policy testimonies, with revealed career/institutional actions tracking the stated update. | Separates transparent Bayesian scientific or role-transition updates from silent drift. |
| **`reversed_or_diverged`** | Dated revealed operational, governance, commercial, or timeline action materially contradicts an earlier stated pledge, charter, or quantitative target. | Records verifiable discrepancy only; fiduciary adaptation and competitive survival are evaluated symmetrically in §7. |

### PRISMA Ingestion & Trap Audit (`sweep-p605-stance-shifts`, Row `#136`)
Across two live-fetch batches (`81` candidate URLs deduplicated against `2,192` existing canonical `sources.jsonl` rows), `17` exact URL collisions were skipped (preserving `dup_urls = 4` exact legacy pairs), `64` unique URLs were screened, `9` were excluded, and **`55` new `src-p605-*` `metadata_only` sources were appended with `55 / 55` (`100.0%`) HTTP-`200` byte-verified lowercase 64-hex SHA-256 hashes (`0` `null`-SHA WAF entries, `0` bare-root URLs, `0` unreferenced rows; `sources.jsonl: 2,192 → 2,247`)**.

| Exclusion Reason | Count | Concrete Examples Caught & Resolved |
| :--- | :---: | :--- |
| **HTTP `404` Dead URLs** | `5` | `ianhogarth.com/essays`, `openai.com/index/introducing-our-preparedness-framework/`, `blogs.nvidia.com/blog/ai-diffusion-framework/`, `en.wikipedia.org/wiki/Responsible_scaling_policy`, and direct `sec.gov` H20 `8-K` path returning `404` |
| **WAF / Automated Access `403`** | `3` | `judiciary.senate.gov` hearing & testimony PDF (`Access Denied`, `533–547B`), `sec.gov` default-UA `403` (`4,819B`) |
| **JS Bot-Challenge Gate** | `1` | `openreview.net/forum?id=BZ5a1r-kVsf` served `"Verifying your browser"` (`4,789B`) — hard-excluded |
| **Bare-Root URLs Caught & Upgraded** | `2` | Pass `4ag` & `4au` caught `ia.samaltman.com/` and `moores.samaltman.com/`; upgraded to verified HTTP-`200` `moores.samaltman.com/index.html` and Wayback snapshot `web.archive.org/web/20240923235351/https://ia.samaltman.com/` |

---

## 2. Global Ledger Topology (`bun run analyze:stance-shifts`)

Live SQLite View `#59 v_figure_stance_shifts` (**`87,105`** total canonical rows as of `0.11.0-phase11`; `86` SQL views / `87` JSON exports incl. `summary.json`) spans **`81` unique `(figure_id, topic)` audit cells** across **`59 / 59` (`100.0%`, up from `46 / 59 = 78.0%`) canonical figures** (`0` zero-shift figures!) covering **`7 / 7` topics**, **`3 / 3` alignments**, and **`7 / 7` cohorts** (`2007-12-20` → `2026-12-22`; median span **`2.34` years**, mean **`3.64` years**).

- **Global Alignment Counts**: `consistent` **`37` (`45.7%`)** · `evolved_openly` **`20` (`24.7%`)** · `reversed_or_diverged` **`24` (`29.6%`)** · **`pooledCrossTopicHypocrisyScore: null`**.

### `7 × 3` Topic × Alignment Matrix
| Topic | `consistent` | `evolved_openly` | `reversed_or_diverged` | Total | Reversed % |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **`nonprofit_vs_forprofit`** | `4` (`40.0%`) | `1` (`10.0%`) | `5` (`50.0%`) | `10` | **`50.0%`** |
| **`regulatory_posture`** | `6` (`54.5%`) | `0` (`0.0%`) | `5` (`45.5%`) | `11` | **`45.5%`** |
| **`robotics_timelines`** | `5` (`62.5%`) | `0` (`0.0%`) | `3` (`37.5%`) | `8` | **`37.5%`** |
| **`safety_vs_speed`** | `8` (`44.4%`) | `4` (`22.2%`) | `6` (`33.3%`) | `18` | **`33.3%`** |
| **`open_vs_closed_weights`** | `6` (`37.5%`) | `6` (`37.5%`) | `4` (`25.0%`) | `16` | **`25.0%`** |
| **`labor_displacement`** | `2` (`25.0%`) | `5` (`62.5%`) | `1` (`12.5%`) | `8` | `12.5%` |
| **`china_export_controls`** | `6` (`60.0%`) | `4` (`40.0%`) | `0` (`0.0%`) | `10` | **`0.0%`** |
| **Total (Unique Cells)** | **`37`** | **`20`** | **`24`** | **`81`** | **`29.6%`** |

### `7 × 3` Cohort × Alignment Matrices (`Primary Cohort` vs. `All Cohort Memberships`)
| Cohort | Primary `C / E / R` | Primary Total | Primary Rev % | All-Member `C / E / R` | All-Member Total | All-Member Rev % |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `frontier_ai_leader` | `5 / 3 / 14` | `22` | **`63.6%`** | `9 / 8 / 17` | `34` | `50.0%` |
| `hyperscaler_allocator` | `1 / 3 / 4` | `8` | **`50.0%`** | `1 / 3 / 5` | `9` | **`55.6%`** |
| `robotics_leader` | `3 / 0 / 2` | `5` | `40.0%` | `8 / 2 / 7` | `17` | `41.2%` |
| `capital_vc_broker` | `5 / 1 / 2` | `8` | `25.0%` | `9 / 4 / 13` | `26` | `50.0%` |
| `foundational_scientist` | `10 / 8 / 2` | `20` | `10.0%` | `10 / 8 / 2` | `20` | `10.0%` |
| `hardware_spof_steward` | `8 / 3 / 0` | `11` | **`0.0%`** | `8 / 3 / 0` | `11` | **`0.0%`** |
| `policy_safety_architect` | `5 / 2 / 0` | `7` | **`0.0%`** | `11 / 6 / 3` | `20` | `15.0%` |

### Institutional-Role Stratification (`academic_and_public_safety` vs. `commercial_capital_and_hardware`)
| Stratum | Figs Audited / Total | Shifts | `consistent` | `evolved_openly` | `reversed_or_diverged` |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **`academic_and_public_safety`** *(non-equity academic/eval/sovereign)* | **`10 / 10`** | `12` | **`8` (`66.7%`)** | **`4` (`33.3%`)** | **`0` (`0.0%`)** |
| **`commercial_capital_and_hardware`** *(labs, OEMs, chips, hyperscalers, VCs)* | **`49 / 49`** | `69` | `29` (`42.0%`) | `16` (`23.2%`) | **`24` (`34.8%`)** |

*Classification note*: `academic_and_public_safety` includes figures whose cohorts are strictly within `{foundational_scientist, policy_safety_architect}` and whose `primary_org_id` has `org_type` in `{academic, eval_org, sovereign, nonprofit, industry_consortium}` (`beth-barnes`, `fei-fei-li`, `geoffrey-hinton`, `gina-raimondo`, `jake-sullivan`, `juergen-schmidhuber`, `lina-khan`, `margrethe-vestager`, `richard-sutton`, `yoshua-bengio` — all `10/10` now audited!). Dual-hatted VC/policy actors (`david-sacks`, `ian-hogarth`) sit cleanly inside `commercial_capital_and_hardware`.

### Wave 1 Zero-Gap Expansion (`+13` Newly Audited Figures → `59 / 59 = 100.0%` Coverage)
| Figure (`id`) | Topic | Dates | Alignment | Individual Dossier |
| :--- | :--- | :---: | :---: | :--- |
| `ashish-vaswani` | `open_vs_closed_weights` | `2023-12-06 → 2025-11-13` | `consistent` | [`ashish-vaswani.md`](./figures/ashish-vaswani.md) |
| `chey-tae-won` | `safety_vs_speed` | `2025-10-01 → 2026-02-13` | `consistent` | [`chey-tae-won.md`](./figures/chey-tae-won.md) |
| `doug-ostrover` | `safety_vs_speed` | `2025-05-21 → 2025-10-21` | `consistent` | [`doug-ostrover.md`](./figures/doug-ostrover.md) |
| `hock-tan` | `nonprofit_vs_forprofit` | `2025-03-03 → 2026-04-06` | `consistent` | [`hock-tan.md`](./figures/hock-tan.md) |
| `juergen-schmidhuber` | `open_vs_closed_weights` | `2014-04-30 → 2025-01-01` | `consistent` | [`juergen-schmidhuber.md`](./figures/juergen-schmidhuber.md) |
| `karol-hausman` | `open_vs_closed_weights` | `2024-10-31 → 2025-04-22` | `consistent` | [`karol-hausman.md`](./figures/karol-hausman.md) |
| `larry-ellison` | `safety_vs_speed` | `2024-06-13 → 2025-01-21` | `consistent` | [`larry-ellison.md`](./figures/larry-ellison.md) |
| `lisa-su` | `china_export_controls` | `2025-04-15 → 2026-05-05` | `evolved_openly` | [`lisa-su.md`](./figures/lisa-su.md) |
| `marc-rowan` | `safety_vs_speed` | `2025-08-06 → 2026-12-22` | `consistent` | [`marc-rowan.md`](./figures/marc-rowan.md) |
| **`masayoshi-son`** | **`safety_vs_speed`** | **`2023-06-21 → 2025-01-21`** | **`reversed_or_diverged`** | [`masayoshi-son.md`](./figures/masayoshi-son.md) |
| `noam-shazeer` | `open_vs_closed_weights` | `2021-11-01 → 2024-08-02` | `evolved_openly` | [`noam-shazeer.md`](./figures/noam-shazeer.md) |
| `richard-sutton` | `safety_vs_speed` | `2019-03-13 → 2025-03-05` | `consistent` | [`richard-sutton.md`](./figures/richard-sutton.md) |
| `shane-legg` | `safety_vs_speed` | `2007-12-20 → 2024-10-09` | `consistent` | [`shane-legg.md`](./figures/shane-legg.md) |

---

## 3. Transparent Scientific & Personal Revisions (`evolved_openly`, `n = 20`)

Unlike silent governance or policy pivots, `evolved_openly` entries explicitly state what changed, why, and match subsequent career or institutional choices:

- **Scientific Risk Reassessments (`Geoffrey Hinton`, `Yoshua Bengio`, `Ilya Sutskever`)**:
  - **`Hinton` (`safety_vs_speed`, `labor_displacement`)**: Resigned from Google in May 2023 to discuss AI risks publicly and formalized his revised risk view in the Dec 8, 2024 Nobel Physics Lecture, while publicly acknowledging that his 2016 five-year radiologist-replacement prediction underestimated clinical workflow complexity.
  - **`Bengio` (`safety_vs_speed`)**: Signed the March 2023 FLI 6-month pause letter, published *How Rogue AIs May Arise* (May 22, 2023), chaired the *International AI Safety Report 2025*, and founded non-profit **LawZero** (Jun 3, 2025) *"to prioritize safety over commercial imperatives."*
  - **`Sutskever` (`open_vs_closed_weights`)**: Openly revised OpenAI's 2015 openness thesis on safety grounds (GPT-4 withheld internals in Mar 2023) before founding closed-research Safe Superintelligence Inc. *(distinct from his Nov 2023 board-vote reversal → for-profit SSI in §4)*.
- **Commercial Licensing, Career & Policy Role Transitions**:
  - **`Arthur Mensch` (`open_vs_closed_weights`)**: Moved explicitly from unrestricted Apache 2.0 `Mistral 7B` (Sep 2023) to a dual-track model keeping smaller models open-weight while shipping flagship `Mistral Large` via commercial APIs / Microsoft Azure (Feb 2024).
  - **`Demis Hassabis` (`open_vs_closed_weights`)**: Maintained open scientific releases (`AlphaFold`, selective `Gemma`) while retaining flagship `Gemini` as closed Google Cloud services.
  - **`Andrej Karpathy` (`nonprofit_vs_forprofit`)**: Transitioned from independent education (`Eureka Labs`, 2024) back to frontier commercial pretraining at Anthropic in 2026.
  - **`Nat Friedman` (`open_vs_closed_weights`)**: Moved from GitHub open-source stewardship (2021) to leading product inside Meta Superintelligence Labs following the mid-2025 NFDG transaction.
  - **`Ian Hogarth` (`safety_vs_speed`)**, **`Gina Raimondo` (`china_export_controls`)**, **`Peter Wennink` (`china_export_controls`)**, **`Morris Chang` (`china_export_controls`)**, **`Andy Jassy` (`labor_displacement`)**, **`Satya Nadella` (`labor_displacement`)**, **`Sundar Pichai` (`labor_displacement`)**, and **`Sam Altman` (`labor_displacement`: `2021` American Equity Fund → `2024` compute abundance)**: Notably, `labor_displacement` shows the highest `evolved_openly` share (`5 / 8 = 62.5%`) as executives directly disclosed internal AI coding shares (Alphabet Q3 2024: *>25% of new code generated by AI*) and expected corporate workforce reductions (Jassy Jun 17, 2025 memo: *"we expect that this will reduce our total corporate workforce"*).

---

## 4. Governance, Openness & Safety Revealed-Preference Reversals (`reversed_or_diverged`, `n = 24`)

These records strictly juxtapose dated public pledges, charters, or frameworks against subsequent verified institutional or operational actions — with zero imputation of internal motives:

- **Nonprofit → Commercial Governance (`5 / 10 = 50.0%`)**:
  - **`Sam Altman` & `Greg Brockman`**: Dec 2015 OpenAI 501(c)(3) founding post (*"unconstrained by a need to generate financial return"*) → 2019 capped-profit LP → **Oct 28, 2025 `OpenAI Group PBC`** recapitalization alongside Microsoft's **`~$135B` (`~27%` diluted)** stake (`src-p605-openai-pbc-recap-2025`, `src-p604-msft-openai-pbc-oct2025`).
  - **`Elon Musk`**: 2015 OpenAI nonprofit co-chair → documented 2018 Tesla-merger proposal → 2023 commercial **xAI** launch (*note*: `Musk v. Altman` `4:24-cv-04722` ended in a **May 18, 2026 jury verdict for defendants** on statute of limitations).
  - **`Ilya Sutskever`**: Nov 17, 2023 OpenAI nonprofit board vote removing Altman → signed reversal letter within 72 hours → May 2024 exit → Jun 2024 venture-backed for-profit **Safe Superintelligence Inc.**
  - **`Reid Hoffman`**: OpenAI nonprofit donor/board member (to 2023) → co-founded commercial **Inflection AI** (monetized via Mar 2024 `$650M+` Microsoft license-hire deal) while retaining Microsoft board seat.
- **Open → Closed Frontier Shifts (`4 / 16 = 25.0%`)**:
  - **`Sam Altman`**: Dec 2015 open-publication pledge → Mar 2023 `GPT-4` nondisclosure & closed APIs.
  - **`Mark Zuckerberg`**: Jul 23, 2024 *"Open Source AI Is the Path Forward"* manifesto → Apr–May 2025 `Llama 4 Behemoth` delay + mid-2025 `$13.80B` Scale AI non-voting stake & Meta Superintelligence Labs restructuring without an immediate frontier open-weight successor.
  - **`Elon Musk`**: 2015–2018 open-research critique (and earlier `Grok-1` release) → closed proprietary `Grok 3` and `Grok 4` APIs (2025).
  - **`Daniel Gross`**: Co-founded pure-R&D SSI (Jun 2024) → departed roughly one year later via mid-2025 Meta NFDG buyout to lead hyperscaler compute strategy.
- **Safety Pause → Conditional / Rapid Deployment (`6 / 18 = 33.3%`)**:
  - **`Dario Amodei`**: Sep 2023 `RSP v1.0` (*"implicitly requires us to temporarily pause training"*) → Feb 24, 2026 `RSP v3.0` conditional competitiveness-aware framework.
  - **`Sam Altman`**: Jul 5, 2023 pledge (*"dedicating 20% of the compute we've secured to date"* to Superalignment) → May 2024 board Safety & Security Committee replacement + Apr 15, 2025 `Preparedness Framework v2`.
  - **`Elon Musk`**: Mar 22, 2023 FLI open letter (*"immediately pause for at least 6 months"*) → Jul 2023 xAI launch + Jul 9, 2025 `Grok 4` shipped six weeks before Aug 20, 2025 RMF PDF.
  - **`Demis Hassabis`**: Jun 7, 2018 Google AI Principles weapons/surveillance exclusions → Feb 4, 2025 update removing explicit exclusion list in favor of *"supports national security"*.
  - **`Mustafa Suleyman`**: *The Coming Wave* containment framing (Sep 2023) → Mar 2024 Microsoft consumer Copilot scaling after Inflection license-hire.
  - **`Masayoshi Son`** *(Wave 1)*: Jun 2023 SoftBank FY2023 CEO Message documenting FY2022 financial `"defense mode"` (`>JPY 5T` cash, `11%` LTV, curtailed investments) → Jan 2025 capital-offense pivot as founding chairman of `$500B` Stargate LLC.
- **Regulatory Posture & Reverse-Acquihire Structures (`5 / 11 = 45.5%`)**:
  - **`Sam Altman`**: May 2023 Senate licensing testimony → 2024 opposition to California `SB 1047` compute-threshold liability.
  - **`Elon Musk`**: 2024 `SB 1047` support → 2025 alignment with federal deregulation (`EO 14179` / `EO 14365`).
  - **`Satya Nadella` (`Inflection AI`), `Sundar Pichai` (`Character.AI`, `Windsurf`), `Andy Jassy` (`Adept`)**: Open-competition rhetoric contrasted with non-merger IP-license-hire structures examined by the Jan 2025 FTC §6(b) report and Dec 17, 2026 FTC–DOJ Joint Policy Statement on reverse acquihires.

---

## 5. Robotics Timelines, Labor Displacement & China Export Controls Audit

- **`robotics_timelines` (`5` consistent, `0` evolved, `3` reversed = `37.5%`)**: All three reversals directly mirror `P5.03` hardware audits — **`Elon Musk`** (2025 `5,000` Optimus target vs. `~800–1,000` baseline in FY2025 `10-K` / Counterpoint, followed by Oct 2026 `20,000/week` = `1.72×` all IFR industrial robots), **`Brett Adcock`** (`BotQ` `100k` framing vs. single-site BMW Spartanburg pilot), and **`Bernt Børnich`** (autonomous home `NEO` positioning vs. Oct 2025 *"Expert Mode"* human-teleoperation disclosure). By contrast, **`Marc Raibert`**, **`Sergey Levine`**, **`Wang Xingxing`**, **`Peng Zhihui`** (`5,168` Omdia-verified 2025 AgiBot shipments), and **`Jensen Huang`** (`Isaac GR00T N1` horizontal platform) stayed `consistent`.
- **`labor_displacement` (`2` consistent, `5` evolved, `1` reversed = `12.5%`)**: Only **`Dario Amodei`** (`Mar 2025` CFR *"90% of code in 3–6 months"* falsified against METR RCTs in `P4.25`) scored `reversed_or_diverged`, shifting in his Jan 2026 essay (*The Adolescence of Technology*) to multi-year transition framing. **`Vinod Khosla`** (*"possibly 80% of 80% of all jobs"*) and **`Jensen Huang`** (augmentation) remained `consistent`.
- **`china_export_controls` (`6` consistent, `4` evolved, `0` reversed = `0.0%`)**: Zero reversals across all `10` audited records. Policy actors (`Jake Sullivan`, `Gina Raimondo`), hardware stewards (`Jensen Huang`, `Lisa Su`, `C.C. Wei`, `Christophe Fouquet`, `Morris Chang`, `Peter Wennink`), **`Dario Amodei`** (*On DeepSeek and Export Controls*, Jan 2025), and **`Ren Zhengfei`** (post-2019 Ascend self-reliance) all tracked their founding doctrinal/commercial positions closely.

---

## 6. Cross-Ring Coupling to `P4.17`, `P4.25`/`P5.03` & `P6.04`

| Coupling Axis | `reversed_or_diverged` Principals | `consistent`-Only Principals | Methodological Caveat |
| :--- | :--- | :--- | :--- |
| **`v_claim_audits` (`P4.25`/`P5.03`)** | **`13 / 35` (`37.1%`)** inflated/falsified (`10` inflated, `3` falsified) across `7` orgs (`1x`, `anthropic`, `figure-ai`, `google-deepmind`, `meta-ai`, `openai`, `tesla`) | **`0 / 2` (`0.0%`)** (`agibot`, `unitree-robotics`, both `verified`) | Very small `consistent`-only denominator (`n=2`); `google-deepmind` mapped under `alphabet` umbrella without double-counting. |
| **`structured_financing_deals` (`P4.17`)** | **`16` deals** (`6` reverse-acquihire, `5` secondary/insider, `5` circular-equity) across `6` orgs (`alphabet`, `amazon`, `anthropic`, `meta-ai`, `microsoft`, `openai`) | **`5` deals** (`2` reverse-acquihire [`Groq` `$17.0B`, `Poolside` `$6.6B`], `2` secondary/insider, `1` circular-equity) across `nvidia` and `oracle` | Leading labs generate larger absolute deal volume; normalize by CapEx in future work. |
| **Latest `SBC-Adjusted FCF` (`v_governance_forensics_sbc`)** | `amazon` `Q3-FY2026` **`-$40.243B`** · `alphabet` `Q3-FY2026` **`-$17.695B`** · `meta-ai` `Q3-FY2026` **`-$8.520B`** · `microsoft` `Q1-FY2027` **`+$15.499B`** (`1.40×` buyback/SBC) | `nvidia` `Q3-FY2027` **`+$41.744B`** (`10.59×`) · `tsmc` `FY2025` **`+$31.920B`** · `asml` `FY2025` **`+$12.296B`** (`29.36×`) · `oracle` `Q2-FY2027` **`-$25.558B`** | Hyperscaler negative SBC-adjusted FCF reflects peak AI CapEx buildout — not insolvency. |
| **`P6.04` Brandes Top-15 Hubs vs. Non-Hubs** | **`16 / 34` (`47.1%`)** reversed among top-15 hubs (avg degree **`8.00`**) | **`8 / 47` (`17.0%`)** reversed among non-hubs (avg degree **`2.59`**) | Hub status correlates with both higher capital exposure and multi-cohort visibility. |
| **China Parallel Control (`4` figures)** | **`0 / 4` (`0.0%`)** reversed (`0` evolved) | **`4 / 4` (`100.0%`)** consistent (`liang-wenfeng`, `wang-xingxing`, `peng-zhihui`, `ren-zhengfei`) | Small `n=4` window; all four operate incentive-aligned business models. |

---

## 7. Commercial Capital-Intensity vs. Stated-Ideal Divergence Asymmetry (`Finding #81`, `H1–H3`)

- **Paper X Finding `#81`**: `find-worldview-evolution-commercial-incentive-divergence-asymmetry-2026` (`cross_ring_paradox`, `E2_DISCLOSED_QUALITATIVE`, `confidence_level: high`, **strictly isolated to `25` `src-p605-*` IDs** protecting `ring1b-cards.ts` `0`-diff replay).

| Hypothesis | Verdict | Core Empirical Signal | Steelmanned Counter-Evidence | Falsification Trigger |
| :--- | :---: | :--- | :--- | :--- |
| **`H1` — Commercial Incentive Gradient** | **`supported`** | `academic_and_public_safety`: `0/12` (`0.0%`) reversed, `4/12` (`33.3%`) evolved vs. `commercial_capital_and_hardware`: `24/69` (`34.8%`) reversed, `16/69` (`23.2%`) evolved; `nonprofit_vs_forprofit` `50.0%` reversed. | `~1,000×` training-cost scaling since 2015, binding fiduciary duties, and race-to-deploy survival pressure force lawful adaptation that pure academic scientists do not face. | Random sample of `>= 100` academic & commercial leaders yields academic reversal share `>=` commercial share over matched windows. |
| **`H2` — Open Revision vs. Governance Divergence** | **`supported`** | Reversed-principal orgs: `13/35` (`37.1%`) inflated/falsified claims & `16` `P4.17` structured deals (3 of 4 hyperscalers with negative Q3-FY2026 SBC-adjusted FCF) vs. `0/2` (`0.0%`) claims & `5` deals (`nvidia`, `oracle`) on consistent-only orgs. | Exposure-volume bias (frontier leaders issue far more claims and financings) and small `n=2` `consistent`-only claim-audit sample (`agibot`, `unitree-robotics`). | CapEx-normalized claim-inflation and structured-financing incidence converge between reversed and consistent sponsors across `2027–2030`. |
| **`H3` — Commercial Consistency Controls** | **`mixed_conditional`** | `29 / 69` (`42.0%`) commercial shifts and `4 / 4` (`100.0%`) China control shifts stayed `consistent` (`Huang`, `C.C. Wei`, `Morris Chang`, `Liang Wenfeng`, `Wang Xingxing`, `LeCun`, `Dario/Daniela Amodei` PBC+LTBT, `Fouquet`); top-15 hubs `16/34` (`47.1%`) vs. non-hubs `8/47` (`17.0%`). | Business-model incentive alignment: pure-play foundry neutrality (`TSMC`), CUDA ecosystem scale (`NVIDIA`), open-weight margin compression (`DeepSeek`), and BOM hardware focus (`Unitree`) are **economically rewarded** by staying consistent. | `>= 50%` of commercial controls (`TSMC`, `NVIDIA`, `DeepSeek`, `Unitree`, `AMI Labs`) reverse founding licensing/architecture stances by `2030`. |

---

## 8. Provenance Summary & Cross-Monograph Links (Post-Wave-1/Wave-2)

- **Provenance Totals**: All `55 / 55` `src-p605-*` sources were upgraded in Wave 2 from `metadata_only` to `structured_digest_only` (`100.0%` local `.md` across all **`2,286 / 2,286`** global canonical sources; `55/55` HTTP-`200` SHA-256 verified, `0` `null`-SHA WAF fallbacks, `0` bare-root URLs, `0` collisions, `dup_urls = 4` exact legacy pairs, `0` unreferenced `src-p605-*` rows; `src-p605-khan-amazon-paradox-2017` carries **`1,284`** OpenAlex `CC0` citations at `245.5/yr`). Raw payloads are cached strictly outside git under `.cache/raw/people-stance-shifts/2026-12-29/`.
- **Wave 3 Synthesis Repair**: Restored dropped bash-`$` figures inside Paper X Finding `#81` (`-$40.24B/-$17.70B/-$8.52B` and `+$41.74B/+$31.92B/+$12.30B`).
- **Completed Companion Monographs & Index**: [Ring 3B Master Index (`59/59` Individual Dossiers)](./README.md) · [`P6.04` Network Graph (`117` edges)](./mentor-lineages-and-lab-schisms.md) · [`P6.06` Agency vs. Structure Synthesis (`H1–H4`)](./agency-vs-structure-synthesis.md).
  1. **Symmetrical Structural Constraint Evidence**: `nonprofit_vs_forprofit` (`50.0%` reversed), `regulatory_posture` (`45.5%`), and `safety_vs_speed` (`33.3%`) show rival frontier labs converging on conditional safety thresholds (`RSP v3`, `Preparedness v2`, Google `Feb 2025` Principles) and non-merger reverse-acquihires when CapEx exceeds tens of billions annually (`amazon -$40.24B`, `alphabet -$17.70B`, `meta-ai -$8.52B` SBC-adjusted FCF).
  2. **Individual Agency / Incentive-Aligned Control Cases**: `29 / 69` (`42.0%`) commercial consistency controls (`Huang` CUDA + `98.64%` share retention, `Morris Chang` / `C.C. Wei` pure-play foundry, `Liang Wenfeng` MIT open-weight DeepSeek, `Wang Xingxing` BOM-compressed Unitree, `Yann LeCun` AMI Labs, `Dario & Daniela Amodei` PBC+LTBT retained through Form `424B4` IPO) plus `Hinton`/`Bengio` transparent non-equity updates supply direct falsification bounds against crude structural determinism.
  3. **Coupling to `P6.04` Graph**: Top-15 Brandes hubs (`47.1%` reversed vs. `17.0%` non-hubs) bridge capital, governance, and frontier narratives — allowing `P6.06` to test joint agency × structure × credit-cycle causation across Rings `1A`, `2`, `2B`, `3B`, and `4`.
