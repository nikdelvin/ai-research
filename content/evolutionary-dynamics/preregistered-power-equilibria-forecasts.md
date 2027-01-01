# Pre-Registered Power Equilibria, Open-Weight Counter-Equilibrium & Institutional Coordination Forecasts (`2027–2040+`)

> **Compliance & Methodological Banner (`AGENTS.md` §4 · `SPEC.md` §9.6)**
> - **Strictly Academic Research (Non-Investment-Advice Notice)**: All compute-concentration, CapEx/D&A, API market-share, antitrust, open-weight, treaty, and governance-charter forecasts in `power_equilibria_and_coordination` are **academic economic, political-science, and technology-forecasting research only** — never financial, trading, or portfolio guidance.
> - **Two-Layer Accountability Separation**: Equilibrium modeling explains structural selection pressures without extinguishing statutory, fiduciary, antitrust, or disclosure accountability of corporate boards, allocators, or sovereign regulators.
> - **Anti-Pooling Policy (`ZERO_CROSS_HORIZON_GRAND_MEAN`)**: Probabilities are never averaged across incompatible domains, event definitions, or horizons. Comparisons against external forecasters occur strictly within paired `question_cluster_id` spreads, and Brier/log-loss/Murphy scores apply strictly to resolved outcomes.
> - **Anti-Pop-Science & Goldwater-Rule Restraint**: Zero evolutionary-psychology slogans, neuro-myth clichés, or armchair clinical/diagnostic labels appear in this ledger.
> - **Honest Provenance & WAF Non-Bypass**: Of `41` `src-p906-*` records ingested by Adapter `#69` (`evolutionary-forecasts`), `39/41` hold live-computed SHA-256 hashes; `2/41` (`src-p906-ca-sb53-2025` and `src-p906-mc-38597-us-gov-veto` on re-fetch) honestly record `content_sha256: null` after Cloudflare/WAF HTTP `403` responses without bypass. Metaculus `#39163` and `#38418` returned WAF HTTP `403` challenge shells and are excluded cleanly.

---

## 1. Executive Summary, Pre-Registration Protocol & Phase 9 `6/6` Gate

This monograph locks **`28` append-only, parent-Git-SHA-anchored forecast entries** in the additive eleventh forecast domain **`power_equilibria_and_coordination`** (`ForecastDomainSchema: 10 -> 11`), completing the final implementation step of Phase 9 (**Paper IX · Ring 3D**, `6/6` atomic steps; `96/161` cumulative steps at `P9.06` completion ahead of Checkpoint 1). Post-Convergence **Waves `1–3`**, all `41/41` `src-p906-*` sources carry local grounded `structured_digest_only` digests (`content/sources/digests/p906-*.md`, incl. `2` honest WAF-403 `null`-SHA records `ca-sb53-2025` & `mc-38597` and SHA-verified Delaware DOJ Oct 28, 2025 OpenAI Group PBC statement `de-ag-openai-pbc-2025`), `16` Wave 1 Ring 3D milestones and `357` canonical orgs anchor **`15/15` modern institutional cases**, and `mech-performative-niche-construction-power-ess` is upgraded to **`empirically_observed`**.

Every newly appended row in `data/audits/forecasts.jsonl` (`115 -> 143`) is anchored to parent commit SHA **`d7015f4bd9ab4a8d9877d9bb2f35d9bd279c96d1`** (immediately prior to the `P9.06` implementation commit — preventing circular self-hashing), leaves lines `1–115` byte-for-byte immutable, cites strictly `src-p906-*` primary records (`0` cross-phase source bleed into Phases 2–8 or `P9.01–P9.05`), and feeds SQLite **View `#76 v_power_equilibria_forecast_scorecard`** plus `bun run score-forecasts` (`schemaVersion: 'v4-ring3d'`, `11/11` domains).

| Portfolio Segment | Rows | Breakdown |
| :--- | ---: | :--- |
| **`ai_research_preregistered` (Unresolved `2027–2040+`)** | `18` | Pillars A–D: `5 / 5 / 4 / 4` · Forward buckets: `2027_2028: 2`, `2029_2030: 8`, `2031_2035: 6`, `2036_2040_plus: 2` |
| **Paired Forward External Baselines** | `5` | `4` Metaculus SSR (`#38597`, `#45465`, `#6728`, `#16005`) + `1` `frontier_lab` (`anthropic` RSP qualitative conversion) |
| **Balanced `retrospective_scored` Anchors** | `5` | `3` resolved `0` (`#41336`, `#41343`, `openai` charter) + `2` resolved `1` (`european-commission` EU AI Act GPAI, `un-ga` GDC) |
| **Total Ring 3D `power_equilibria_and_coordination`** | **`28`** | `3` distinct external `forecaster_type`s · `5` paired forward clusters · `41/41` `src-p906-*` linked (`72,864` OpenAlex citations) |

---

## 2. Proper-Scoring Methodology & `P4.32` / `P5.09` / `P8.06` Integration

All scoring math remains centralized inside `packages/cli/src/forecast-scorer.ts` (`schemaVersion: 'v4-ring3d'`) following Brier (1950), Murphy (1973), Gneiting & Raftery (2007), and Mellers et al. (2014):

- **Brier Score**: `BS = (p - y)^2`, bounded in `[0, 1]`, strictly proper.
- **Clipped Natural Log-Loss**: `LL = -[y * ln(p_clip) + (1 - y) * ln(1 - p_clip)]` with `eps = 1e-6`.
- **Brier Skill Score (`BSS`)**: `BSS = 1 - mean(BS) / [y_bar * (1 - y_bar)]`, defined whenever base rate `y_bar` lies strictly inside `(0, 1)`.
- **Exact Murphy Decomposition**: `mean(BS) = REL - RES + UNC` verified numerically below `1e-9` residual inside `forecast-scorer.test.ts`.
- **Qualitative Conversion Sensitivity (`E2_DISCLOSED_QUALITATIVE`)**: Because statutory timelines and voluntary charters do not always publish explicit probability numbers, all `3` qualitative retrospective anchors are swept across `[0.70, 0.80, 0.90]`.
- **Cross-Phase Isolation**: `RING2B_FORECAST_DOMAINS` (`3`) and `RING3C_FORECAST_DOMAINS` (`1`) remain untouched; `RING3D_FORECAST_DOMAINS` (`1`) is excluded in both `phase4-cards.ts` and `phase4-inventory.ts` Domain J, preserving Phase 4 (`652` sources, `56` forecasts, `0 / 7,856`), Phases 5–8 (`0`), and Ring 1B (`0`).

---

## 3. Pillar A — Frontier Compute, CapEx/D&A & API HHI Concentration (`2029–2037`)

Pillar A converts Ring 2 capital-intensity baselines (`$709.807B` TTM CapEx = `3.77×` D&A `$188.466B`, `$1,278.752B` uncommenced leases, `$271.096B` exact net off-BS across `8` deals, custom ASICs `24.55%` `2026-Q2`) and **`P9.05`** (`H1` / `H5`) structural concentration hypotheses into five falsifiable out-of-sample thresholds anchored in empirical industrial organization (`Rochet & Tirole 2003`, `Farrell & Klemperer 2007`, `Bresnahan & Reiss 1991`, `Berry, Gaynor & Scott Morton 2019`, `DOJ v. Google 2024`).

| `forecast_id` | Resolution Date | `p [lo, hi]` | Key Empirical Anchor & Mechanism |
| :--- | :---: | :---: | :--- |
| `fcst-pre-p9-hyperscaler-capex-da-2p5x-2030` | `2030-12-31` | `0.48 [0.30, 0.66]` | 5-hyperscaler TTM CapEx / D&A `>= 2.50x` (baseline `3.77x` in FY2026) |
| `fcst-pre-p9-top3-api-share-70pct-2030` | `2030-12-31` | `0.56 [0.38, 0.72]` | Top-3 paid commercial LLM API revenue share `>= 70%` (two-sided lock-in) |
| `fcst-pre-p9-nvidia-dc-share-70pct-2029` | `2029-12-31` | `0.42 [0.24, 0.60]` | NVIDIA H100e shipment share `>= 70%` vs. custom ASICs (`24.55%` `2026-Q2`) |
| `fcst-pre-p9-doj-default-search-unwound-2031` | `2031-01-20` | `0.54 [0.36, 0.72]` | U.S. iPhone ships without exclusive paid Google default search (paired `#16005`) |
| `fcst-pre-p9-top5-compute-hhi-above-2500-2036` | `2037-12-31` | `0.36 [0.20, 0.56]` | Global AI DC IT-power HHI `>= 2,500` (DOJ/FTC highly concentrated floor) |

---

## 4. Pillar B — Permissive Open-Weight Counter-Equilibrium & Margin Survival (`2027–2035`)

Pillar B operationalizes Ring 3A **`P7.04`** (`WEST_CLOSED / CN_OPEN` paid API ratio `8.77×–40.32×`, `0` Chinese models in ECI `165+`, `5/8` `L2 -> L1` license retreats at ECI `>= 155`) and **`P9.05`** (`H4` escape dynamics) using mixed-duopoly and open-source economics (`Casadesus-Masanell & Ghemawat 2006`, `Economides & Katsamakas 2006`, `Nagle 2018`, `Lakhani & von Hippel 2003`, `Henkel 2006`).

| `forecast_id` | Resolution Date | `p [lo, hi]` | Key Empirical Anchor & Mechanism |
| :--- | :---: | :---: | :--- |
| `fcst-pre-p9-ow-mythos-cyber-mid2027` | `2027-07-01` | `0.64 [0.46, 0.80]` | Open-weight Mythos-level cyber parity before July 2027 (paired `#45465`) |
| `fcst-pre-p9-ow-imo-gold-2030` | `2030-02-06` | `0.72 [0.54, 0.86]` | Open-source (public-weight) AI wins IMO gold under competition rules (paired `#6728` CDF) |
| `fcst-pre-p9-ow-coding-lag-le12mo-2030` | `2030-12-31` | `0.66 [0.48, 0.82]` | MIT/Apache-2.0 coding model lag `<= 12` months behind closed frontier |
| `fcst-pre-p9-west-cn-api-ratio-ge5x-2032` | `2032-12-31` | `0.44 [0.26, 0.62]` | `WEST_CLOSED / CN_OPEN` matched-capability token ratio stays `>= 5.0x` |
| `fcst-pre-p9-permissive-ow-top10-2035` | `2035-12-31` | `0.58 [0.40, 0.75]` | `>= 2` OSI/MIT/Apache-2.0 open-weight models in global top-10 |

---

## 5. Pillar C — International Coordination Treaties vs. Race Defection (`2027–2040`)

Pillar C translates **`P9.05`**'s Becker–Stigler–Bowles sanction thresholds (`F = 0.50 -> s_net = -0.0458` crowding-out dip, break-even `F* = 1.1958`, escape `F_esc = 6.8553`) and international-relations arms-control theory (`Fearon 1995/1998`, `Snidal 1985`, `Abbott & Snidal 2000`, `Koremenos et al. 2001`, `Nordhaus 2015`, `Coe & Vaynman 2020`) into four hard-verification treaty and statutory-veto bets.

| `forecast_id` | Resolution Date | `p [lo, hi]` | Key Empirical Anchor & Mechanism |
| :--- | :---: | :---: | :--- |
| `fcst-pre-p9-us-gov-veto-frontier-2027` | `2027-12-31` | `0.26 [0.14, 0.42]` | Binding U.S. government deployment veto by 2028 (paired `#38597`) |
| `fcst-pre-p9-us-china-verifiable-treaty-2030` | `2030-12-31` | `0.11 [0.04, 0.24]` | Ratified, hardware-verified U.S.–China compute-cap treaty |
| `fcst-pre-p9-binding-compute-club-2035` | `2035-12-31` | `0.31 [0.16, 0.48]` | `>= 3` major blocs enforce tariff/access compute-governance club |
| `fcst-pre-p9-global-compute-treaty-2040` | `2040-12-31` | `0.28 [0.14, 0.46]` | UN multilateral verified AI treaty (`>= 30` states incl. US + EU) |

Notice the monotonic escalation reflecting hard-vs.-soft-law transition friction: bilateral verified treaty by `2030` sits at `0.11`, while a smaller allied club with trade penalties (`0.31` by `2035`) remains more probable than universal multilateral verification (`0.28` by `2040`).

---

## 6. Pillar D — Lab Governance-Charter Reversals, Voluntary RSP Softening & Dual-Class Control (`2030–2035`)

Pillar D anchors directly to Ring 3B **`P6.05`/`P6.06`** (`81` stance shifts across `59/59` figures; commercial reversals `24/69 = 34.8%` vs. `0/12` academic/safety and `0/11` hardware SPOF stewards; `5/10` `nonprofit_vs_forprofit` shifts), Ring 2 (`8/8` unreported reverse acquihires `$43.150B`), and self-regulation/corporate-governance empirical studies (`King & Lenox 2000`, `Maxwell, Lyon & Hackett 2000`, `Gunningham & Rees 1997`, `Short & Toffel 2010`, `Gompers, Ishii & Metrick 2003`).

| `forecast_id` | Resolution Date | `p [lo, hi]` | Key Empirical Anchor & Mechanism |
| :--- | :---: | :---: | :--- |
| `fcst-pre-p9-voluntary-rsp-softening-50pct-2030` | `2030-12-31` | `0.62 [0.44, 0.78]` | `>= 50%` of Western labs waive/dilute a binding RSP halt gate (paired `anthropic`) |
| `fcst-pre-p9-dual-class-ai-ipos-50pct-2030` | `2030-12-31` | `0.58 [0.40, 0.74]` | `>= 50%` of `>= $10B` AI/AI-infra IPOs (`2025–2030`) use dual-class control |
| `fcst-pre-p9-reverse-acquihire-curbed-2032` | `2032-12-31` | `0.38 [0.22, 0.56]` | `>= 2` formal DOJ/FTC/EC/CMA unwinds/remedies on reverse acquihires |
| `fcst-pre-p9-ai-lab-charter-reversal-2035` | `2035-12-31` | `0.54 [0.36, 0.72]` | `>= 1` additional mission-locked/PBC lab repeals or dilutes charter lock |

---

## 7. Paired External Baseline Divergence (`Metaculus` SSR & `anthropic`)

Five forward clusters directly compare `ai_research_preregistered` priors against external reference baselines (`delta = prereg - baseline`):

| `question_cluster_id` | Prereg `p` | External Baseline (`issuer`) | External `p [lo, hi]` | `Delta` | Evidence & Pool Notes |
| :--- | :---: | :--- | :---: | :---: | :--- |
| `cluster-p9-us-gov-veto-2027` | `0.26` | `metaculus` (`#38597`) | `0.40 [0.30, 0.4782]` | `-0.1400` | `n=38` SSR Tick 1 read; Tick 2 WAF-403 `null` SHA |
| `cluster-p9-ow-cyber-2027` | `0.64` | `metaculus` (`#45465`) | `0.85 [0.80, 0.95]` | `-0.2100` | `n=63`, SHA-verified (`416,635B`) |
| `cluster-p9-ow-imo-gold-2030` | `0.72` | `metaculus` (`#6728` CDF) | `0.8855 [null, null]` | `-0.1655` | `n=286`, SHA-verified 201-pt CDF (`488,662B`) |
| `cluster-p9-antitrust-default-2031` | `0.54` | `metaculus` (`#16005` CDF) | `0.6945 [null, null]` | `-0.1545` | `n=8`, SHA-verified 201-pt CDF (`405,698B`) |
| `cluster-p9-rsp-softening-2030` | `0.62` | `anthropic` (`frontier_lab`) | `0.20 [0.10, 0.30]` | `+0.4200` | `E2` qualitative conversion of voluntary RSP posture |

Two additional Metaculus candidates (`#39163` and `#38418`) returned Cloudflare WAF HTTP `403` challenge pages (`5,667B` / `5,730B`) during screening and are honestly excluded without fabrication or anti-bot bypass.

---

## 8. Balanced `3/2` Retrospective Calibration & Qualitative Sensitivity Sweep

To prevent degenerate `baseRate = 0.0` or `1.0` calibration sets, `power_equilibria_and_coordination` pairs **three `outcome_resolved = 0` events** against **two `outcome_resolved = 1` events** (`baseRate = 0.400`, `UNC = 0.240000`):

| `forecast_id` | Type (`Issuer`) | Tier | `p` | `y` | Brier | Log-Loss |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| `fcst-retro-p9-mc-41336-openai-price-cut-2026` | `metaculus_community` (`metaculus`) | `E1` | `0.050` | `0` | `0.002500` | `0.051293` |
| `fcst-retro-p9-mc-41343-nvda-china-gpu-2026` | `metaculus_community` (`metaculus`) | `E1` | `0.001` | `0` | `0.000001` | `0.001001` |
| `fcst-retro-p9-openai-nonprofit-hold-2025` | `frontier_lab` (`openai`) | `E2` | `0.800` | `0` | `0.640000` | `1.609438` |
| `fcst-retro-p9-eu-ai-act-gpai-effective-2025` | `economist_consensus` (`european-commission`) | `E2` | `0.800` | `1` | `0.040000` | `0.223144` |
| `fcst-retro-p9-un-gdc-adoption-2024` | `economist_consensus` (`un-ga`) | `E2` | `0.800` | `1` | `0.040000` | `0.223144` |

- **Retrospective Aggregates (`n = 5`)**: `baseRate = 0.400`, `meanBrier = 0.144500`, `meanLogLoss = 0.421604`, **`BSS = +0.397917`** (exact Murphy identity residual `< 1e-12`).
- **`E2_DISCLOSED_QUALITATIVE` Sensitivity Sweep (`3` rows)**:
  - At `p = 0.70`: `openai` BS `0.4900`, `eu-ai-act` BS `0.0900`, `un-gdc` BS `0.0900` → mean BS **`0.223333`**
  - At `p = 0.80`: `openai` BS `0.6400`, `eu-ai-act` BS `0.0400`, `un-gdc` BS `0.0400` → mean BS **`0.240000`**
  - At `p = 0.90`: `openai` BS `0.8100`, `eu-ai-act` BS `0.0100`, `un-gdc` BS `0.0100` → mean BS **`0.276667`**

### Closing-Snapshot vs. Opening/Midpoint Horizon Sensitivity Disclosure (Metaculus `#41336` & `#41343`)

Both retrospective `E1` Metaculus anchors record question `created_at` (`2025-12-27` / `2025-12-29`, prior to `open_time = 2026-01-12T16:00:00Z`) in `registered_at`, while canonical scoring uses final pre-close `recency_weighted.latest` consensus snapshots — strictly pre-resolution with zero post-resolution leakage:

- **`#41336` (`n = 392` history entries)**: `latest.start_time = 2026-02-28T15:48:12Z` (`n = 1,063`, `p = 0.050`), `12 min` before `actual_close_time = 2026-02-28T16:00:00Z` and `15 d` before `actual_resolve_time = 2026-03-15T16:31:00Z`.
- **`#41343` (`n = 372` history entries)**: `latest.start_time = 2026-03-10T15:55:31Z` (`n = 1,059`, `p = 0.001`), `4.5 min` before `actual_close_time = 2026-03-10T16:00:00Z` and `5 d` before `actual_resolve_time = 2026-03-15T16:23:00Z`.

Holding the three `E2` retrospective rows fixed at `p = 0.80` (`UNC = 0.240000`), full `recency_weighted.history` replay across horizons yields:

| Snapshot Horizon | `#41336` `p` (`UTC`, `n`) | `#41343` `p` (`UTC`, `n`) | Mean Brier | BSS | Mean Log-Loss |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Opening multi-forecaster (`h[1]`) | `0.350` (`2026-01-13T01:14:38Z`, `196`) | `0.100` (`2026-01-13T00:03:59Z`, `216`) | `0.170500` | `+0.289583` | `0.518374` |
| Day-1 (`h[2]`) | `0.240` (`2026-01-13T10:22:51Z`, `293`) | `0.100` (`2026-01-13T07:57:51Z`, `313`) | `0.157520` | `+0.343667` | `0.487104` |
| Calendar midpoint | `0.450` (`2026-02-05T10:23:44Z`, `1,208`) | `0.020` (`2026-02-10T11:12:22Z`, `1,354`) | `0.184580` | `+0.230917` | `0.534753` |
| History-index first quartile (`h[98]`/`h[93]`) | `0.140` (`2026-02-18T15:15:10Z`, `1,161`) | `0.012` (`2026-02-12T11:04:32Z`, `1,307`) | `0.147949` | `+0.383547` | `0.443724` |
| Closing (`recency_weighted.latest`, scored) | `0.050` (`2026-02-28T15:48:12Z`, `1,063`) | `0.001` (`2026-03-10T15:55:31Z`, `1,059`) | `0.144500` | `+0.397917` | `0.421604` |

Per append-only temporal immutability rules, canonical `data/audits/forecasts.jsonl` remains byte-untouched at the scored closing consensus snapshots (`0.050`, `0.001`).

Note that binding enacted statutory/multilateral milestones (`EU AI Act GPAI` and `UN GDC`) resolved `1`, whereas the non-statutory founding nonprofit charter commitment resolved `0` — illustrating the core **`P9.05`** distinction between enforceable law and voluntary pledges.

---

## 9. Six Steelmanned Counter-Evidence Pillars, OpenAlex Triangulation & Append-Only `v2` Policy

**OpenAlex CC0 Primary Corpus (`30/30` works, `1950–2019`, `72,864` cumulative citations, mean `2,428.8`)**:
- Pillar 1 (IO / Concentration, `7` works): `18,847` citations (`Rochet & Tirole 2003`, `Aghion et al. 2005`, `Farrell & Klemperer 2007`, `Bresnahan & Reiss 1991`, `Carlton & Waldman 2002`, `Berry, Gaynor & Scott Morton 2019`, `Shapiro 2018`).
- Pillar 2 (Mixed-Duopoly Open Source, `5` works): `4,156` citations (`Lakhani & von Hippel 2003`, `Henkel 2006`, `Economides & Katsamakas 2006`, `Casadesus-Masanell & Ghemawat 2006`, `Nagle 2018`).
- Pillar 3 (Treaties & Arms Control, `9` works): `15,939` citations (`Fearon 1995/1998`, `Abbott & Snidal 2000`, `Koremenos et al. 2001`, `Nordhaus 2015`, `Snidal 1985`, `Barrett & Dannenberg 2012`, `Kydd 2000`, `Coe & Vaynman 2020`).
- Pillar 4 (Governance, Self-Regulation & Proper Scoring, `9` works): `33,922` citations (`Gneiting & Raftery 2007`, `Gompers, Ishii & Metrick 2003`, `Brier 1950`, `King & Lenox 2000`, `Murphy 1973`, `Maxwell, Lyon & Hackett 2000`, `Gunningham & Rees 1997`, `Short & Toffel 2010`, `Mellers et al. 2014`).
- Caught wrong-paper DOI traps `10.1093/oxrep/grad021` and `10.1111/j.1530-9134.2006.00112.x` plus HTTP-`404` FTC AI-partnerships URL are mechanically banned and excluded.

**Six Steelmanned Counter-Evidence Pillars**:
1. **Qualitative Elicitation Uncertainty**: `3/5` retrospective rows (`openai`, `eu-ai-act`, `un-gdc`) convert qualitative statements to `0.80 [0.70, 0.90]` rather than quoting explicit ex-ante probabilities. Moreover, scoring final pre-close Metaculus snapshots (`2026-02-28` / `2026-03-10`) rather than opening (`0.35`/`0.10`, `BSS = +0.289583`) or calendar-midpoint (`0.45`/`0.02`, `BSS = +0.230917`) liquidity lifts retrospective `BSS` by `+0.1083` to `+0.1670` despite zero post-resolution leakage.
2. **WAF-403 Sampling & Hash Gaps**: `CA SB 53` (`leginfo.legislature.ca.gov`) and Metaculus `#38597` (re-fetch) returned HTTP `403` WAF shells (`content_sha256: null`), while `#39163` and `#38418` are excluded; live odds may drift post-capture.
3. **Thin External Crowd Liquidity**: Metaculus `#16005` (`n = 8`) and `#38597` (`n = 38`) carry high sampling variance relative to `#41336` (`n = 1,063`) and `#41343` (`n = 1,059`).
4. **Faster-Than-Expected Escape / Commoditization**: Permissive open-weight ecosystems (`DeepSeek`/`Qwen`), custom ASICs, and aggressive antitrust remedies could compress hyperscaler margins and API HHI below our `0.48–0.56` priors.
5. **Crisis-Catalyzed Hard Law**: An acute autonomous cyber, critical-infrastructure, or biological incident could trigger binding U.S. vetoes or bilateral treaties well above peacetime `0.11–0.31` priors (analogous to IAEA/OPCW post-shock transitions).
6. **Non-Stationarity & Structural Breaks**: Multi-decade horizons (`2035–2040`) span potential compute-paradigm shifts, energy breakthroughs, or sovereign-debt resets that invalidate FY2026 static extrapolations.

**Append-Only `v2` Revision Policy & Falsification Criteria**: Historical rows in `data/audits/forecasts.jsonl` are **never overwritten**. When new empirical evidence arrives (e.g., `2027` resolution of `#45465`/`#38597` or post-`P10`/`P11` updates), revised beliefs must be appended as new dated rows with a new Git commit SHA anchor and distinct `forecast_id` suffix (e.g., `-v2`), preserving full point-in-time Brier auditability.

---

## 10. Phase 9 Convergence Complete (`W1–W4`, `0.9.0-phase9`), Downstream Phases 10–13 & Observatory Lens 11

- **Phase 9 Status (Post-Convergence Waves `1–4` & R1–R2 Fixes, `0.9.0-phase9`)**: All `6/6` implementation steps of Paper IX (`P9.01–P9.06`), **Checkpoint 1**, **Convergence Waves `1–4`**, and **Red-Team R1–R2** fixes are complete ([Ring 3D Master Index](./README.md) · [10/10 Loops & 21/21 Equilibria Catalog](./neuromodulatory-loops-and-equilibria-catalog.md) · [Phase 9 Coverage Inventory](../audits/phase9-coverage-inventory.md)): `319/319` `structured_digest_only` local digests (`2,932/2,932 = 100.0%` global local `.md`), `16` Wave 1 Ring 3D milestones, `357` orgs (`15/15` modern institutional cases linked), `mech-performative-niche-construction-power-ess` upgraded to **`empirically_observed`** (`18` `src-p9*` IDs, `4` blockers), **Paper XII Finding `#100`** (`find-preregistered-power-equilibria-open-weight-and-coordination-forecasts-2026`) strictly isolated to `41/41` `src-p906-*` records, **`bun run inventory:phase9`** CI-locked at **`0 / 2,499` `unfilled_gap`** (`7` domains, `419` entities, `2,411 / 81 / 0 / 7 / 0`), consolidated **Validator Pass `4br`**, and FAIR **`0.9.0-phase9`**.
- **Downstream Rings**: Feeds **Phases 10–11** (software survival & SaaS concentration tests), **Phase 12** (Paper XII capstone synthesis coupling all eleven foundational rings), and **Observatory Lens 11** (`Power Equilibria, Open-Weight Margins & Coordination Scorecard`).
