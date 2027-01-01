# Pre-Registered Human–AI Cognitive Bandwidth, BCI & Cognitive-Offloading Forecasts (`2027–2040+`)

> **Compliance Banner — Academic Non-Investment-Advice, Neurobiological Precision & Anti-Pooling Policy**
>
> - **Non-Investment-Advice**: All forecasts regarding Neuralink, Synchron, Paradromics, peripheral sEMG wearables, LLM serving efficiency, and postsecondary education are strictly academic technology-forecasting and cognitive-science research anchored in audited public filings, peer-reviewed neuroscience, `ClinicalTrials.gov` v2 U.S. Public Domain records, and archived `Metaculus` SSR snapshots. Zero financial, trading, or investment advice is implied.
> - **Neurobiological Precision & Anti-Pop-Science Policy**: Every claim distinguishes endogenous cortical decoding from evoked SSVEP flicker (`Chen 2015`), stationary fMRI/MEG (`Tang 2023`, `Défossez 2023`), and peripheral neuromuscular sEMG (`Kaifosh 2025`). Pop-neuroscience simplifications are excluded mechanically by Validator Pass `4bj`.
> - **Zero Cross-Horizon Pooling (`ZERO_CROSS_HORIZON_GRAND_MEAN`)**: Probabilities are never averaged across incompatible domains, construct definitions, or time horizons. External baselines are compared strictly via paired `question_cluster_id` spreads; proper scores (`Brier`, clipped natural `LogLoss`, `BSS`, Murphy `REL - RES + UNC`) are computed solely over resolved outcomes.

---

## 1. Executive Summary, Pre-Registration Protocol & Phase 8 `6/6` Gate

This monograph registers the **Ring 3C (`Paper VIII`)** pre-registered forecast portfolio inside the new additive domain **`cognitive_bandwidth_and_bci`** (`ForecastDomainSchema: 9 → 10`, preserving `DATASET_MANIFEST.length === 59`), closing Phase 8 implementation (**`6 / 6` atomic steps**) ahead of Checkpoint 1 and Convergence Waves `W1–W4`.

- **Parent Git Commit SHA Anchor** (zero circular self-hashing): `e47b4ee0e916da154da4206793b88f0a0860fac7`
- **Append-Only Temporal Immutability**: Lines `1–88` of `data/audits/forecasts.jsonl` (`56` Ring 4 + `32` Ring 2B rows) remain byte-for-byte unchanged (`SHA-256 prefix: d444b99b00de285b`); **`27` new Ring 3C rows** are appended (`88 → 115` total forecasts across `10/10` domains: `70` `ai_research_preregistered`, `45` external baselines, `14` resolved, `101` unresolved).
- **Zero-Auth Provenance Corpus (`Adapter #62`, `cognition-forecasts` + Wave 2 `phase8-cards`)**: Emits `sources` only (`providers.yaml: 66 → 67`; `31/31` Wave 2 `structured_digest_only` local digests in `content/sources/digests/p806-*.md`, plus Wave 1 `4/4` ClinicalTrials.gov sponsors in `orgs.yaml` [`350` total: `neuralink`, `synchron`, `paradromics`, `braingate`] and `16` Ring 3C `milestones`!) so offline replays remain `0`-diff despite parent-SHA anchors on `forecasts.jsonl`:
  - **`21/21` SHA-verified DOI-locked OpenAlex CC0 works** (`2006-01-26` to `2025-08-01`, **`17,975` cumulative citations**, mean **`856.0`**);
  - **`4/4` SHA-verified `ClinicalTrials.gov` v2 U.S. Public Domain JSON studies** (`NCT06429735` Neuralink PRIME `n=15`, `NCT05035823` Synchron COMMAND `n=6`, `NCT06094205` BrainGate2 BG-Speech-02 `n=2`, `NCT07357428` Paradromics Connect-One `n=2`; `NCT06041016` returned HTTP `404` and is excluded);
  - **`5/6` SHA-verified live-paced Metaculus SSR HTML pages** (`#2955`, `#9551`, `#23937`, `#372`, `#4319` at `minIntervalMs: 2200, maxConcurrent: 1`, `382–429 KB` full Next.js RSC payloads; `#4966` honestly recorded `content_sha256: null` when uncached/blocked; `#40281` returned HTTP `403` and is excluded with zero bypass or fabricated crowd values).
- **Cross-Phase Isolation Verified**: `RING2B_FORECAST_DOMAINS` (`size === 3`) and `RING3C_FORECAST_DOMAINS` (`size === 1`) remain cleanly disjoint inside `phase4-cards.ts` and `phase4-inventory.ts`, preserving Phase 4 (`652` sources, `56` Domain J forecasts, `0 / 7,856` `unfilled_gap`), Phase 5 (`32` Ring 2B forecasts, `0` gaps), Phase 6 (`0`), Phase 7 (`0`), and Ring 1B (`0`).

| Portfolio Slice | Total | `ai_research_preregistered` | External Baselines | Resolved | Unresolved | SHA-OK / Null-SHA |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **`cognitive_bandwidth_and_bci` (Ring 3C, `P8.06`)** | **`27`** | **`17`** | **`10`** (`5` MC, `4` lab, `1` econ) | **`5`** (`2` `0` / `3` `1`) | **`22`** | **`27/27`** (forecast-cited) |
| Combined Ledger (`10/10` domains, `v3-ring3c`) | **`115`** | **`70`** | **`45`** | **`14`** (`8` `0` / `6` `1`) | **`101`** | `114` / `1` |

---

## 2. Proper-Scoring Methodology & `P4.32` / `P5.09` Integration

All scoring executes inside the single canonical **`bun run score-forecasts [--json]`** engine (`schemaVersion: 'v3-ring3c'`, `FORECAST_DOMAINS.length === 10`), backed by SQLite View **`#70 v_cognition_forecast_scorecard`** (`70` SQL views / `71` JSON exports incl. `summary.json`).

- **Brier Score**: $\text{BS}(p, y) = (p - y)^2$ (strictly proper quadratic score on $[0, 1]$).
- **Clipped Natural Log-Loss** ($\varepsilon = 10^{-6}$): $\text{LL}(p, y) = -[y \ln(\tilde{p}) + (1 - y) \ln(1 - \tilde{p})]$, where $\tilde{p} = \min(1 - \varepsilon, \max(\varepsilon, p))$.
- **Brier Skill Score**: $\text{BSS} = 1 - \overline{\text{BS}} / [\bar{y}(1 - \bar{y})]$, undefined (`null`) whenever the base rate is degenerate ($0$ or $1$).
- **Exact Murphy (1973) Decomposition**: $\overline{\text{BS}} = \text{REL} - \text{RES} + \text{UNC}$ grouped by distinct forecast probabilities (`checkResidual < 1e-15`).
- **Macro-Regime Simplices Unchanged**: Both `2030-12-31` and `2040-12-31` 5-regime `A–E` simplices remain exact `1.000000`.
- **Live Ring 3C SQLite Couplings**: Anchored directly to **`v_cognition_inverse_moravec_panel`** (`12` subsystems: `6` `embodied_closed_loop` / `2` `sensory_feedforward` / `4` `symbolic_cultural`), **`v_human_ai_bandwidth`** (**`59` live rows** post-Wave-1 matching `score-forecasts --json` `cognitionSlice.liveRing3cAnchors.bandwidthRowsCount === 59`: `16` paired + `25` `human_only_baseline` [incl. `6` `bw-w1-sub-*` + `6` `bw-w1-bci-*`] + `18` `cognitive_prosthetic_rct` split `9+` / `9-`; `bw-conscious-power-watts = 70.0x` power-cost penalty = `0.0143x` efficiency), and **`v_embodied_vla_landscape`** (`27` VLAs, `0/27` continuous intervention `%` disclosed).

### Horizon Distribution (`v_cognition_forecast_scorecard`, `27` rows)

| `horizon_bucket` | `ai_research_preregistered` | External Baselines | Resolved | Primary Role |
| :--- | :---: | :---: | :---: | :--- |
| `retrospective_scored` | `0` | `5` | `5` | Balanced `2/3` (`0`/`1`) calibration control |
| `2027_2028` | `1` | `0` | `0` | Mature-repo coding RCT replication window |
| `2029_2030` | `7` | `0` | `0` | Speech BCI, clinical FDA, `bits/J`, RULER, tutoring & unguarded offloading |
| `2031_2035` | `6` | `2` | `0` | Non-invasive cortical vs. sEMG, `>40 bits/s`, elective FDA & `MC #2955` |
| `2036_2040_plus` | `3` | `3` | `0` | Direct brain-to-brain (`#23937`), WBE (`#372`), college attendance (`#4319`) |

---

## 3. Pillar A — Invasive & Non-Invasive BCI Throughput (`bits/s`), Latency & FDA Clearance (`8` Preregistered Rows)

Pillar A cleanly separates **penetrating/endovascular cortical implants**, **evoked-potential non-invasive EEG (`SSVEP`)**, **endogenous non-invasive cortical imaging**, and **peripheral neuromuscular wrist wearables (`sEMG`)**.

| `forecast_id` | Horizon | Resolution Date | `p [low, high]` | Empirical Anchor & Construct Scope |
| :--- | :---: | :---: | :---: | :--- |
| `fcst-pre-bci-invasive-speech-100wpm-2030` | `2029_2030` | `2030-12-31` | **`0.56 [0.38, 0.72]`** | `Card 2024` (NEJM, `97.5%`, `~32 wpm`), `Willett 2023` (`62 wpm`), `Littlejohn`/`Wairagkar 2025` streaming voice |
| `fcst-pre-bci-noninvasive-cortical-20bps-2032` | `2031_2035` | `2032-12-31` | **`0.14 [0.06, 0.28]`** | Portable `<2 kg` endogenous decoding (`>=20 bits/s`); excludes SSVEP (`Chen 2015`), fMRI/MEG, and sEMG |
| `fcst-pre-bci-invasive-40bps-sustained-2035` | `2031_2035` | `2035-12-31` | **`0.26 [0.12, 0.44]`** | Net error-corrected Shannon ITR `>40 bits/s` (`>=10 min`, `>=3` chronic patients); surpasses `~39 bits/s` speech ceiling |
| `fcst-pre-bci-fda-clinical-pma-2030` | `2029_2030` | `2030-12-31` | **`0.62 [0.44, 0.78]`** | Synchron COMMAND (`NCT05035823`, `n=6`) & Neuralink PRIME (`NCT06429735`, `n=15`) both `ACTIVE_NOT_RECRUITING` |
| `fcst-pre-bci-fda-elective-healthy-2035` | `2031_2035` | `2035-12-31` | **`0.08 [0.03, 0.18]`** | Non-therapeutic healthy-adult implanted BCI PMA/De Novo; Class III risk-benefit hurdle |
| `fcst-pre-semg-peripheral-wearable-10m-2032` | `2031_2035` | `2032-12-31` | **`0.44 [0.26, 0.62]`** | `Kaifosh 2025` (Nature, CTRL-labs/Meta) calibration-free wrist sEMG; non-cortical mass-market alternative |
| `fcst-pre-bci-brain-to-brain-2049` | `2036_2040_plus` | `2049-12-31` | **`0.42 [0.24, 0.60]`** | Paired w/ `MC #23937` (`0.75`); read-out (`Kunz 2025`) outpaces coarse cortical write-in |
| `fcst-pre-wbe-before-silicon-hlai-2040` | `2036_2040_plus` | `2040-12-31` | **`0.02 [0.005, 0.05]`** | Paired w/ `MC #372` (`0.01`); `~10^{14}` synapses + glial states lag silicon scaling |

### Live Active Clinical Trials Registry Snapshot (`ClinicalTrials.gov` v2, `CC0-1.0`)

| Source ID | NCT ID | Status | Start Date | Enrollment (`n`) | Lead Sponsor |
| :--- | :---: | :---: | :---: | :---: | :--- |
| `src-p806-ct-neuralink-prime` | `NCT06429735` | `ACTIVE_NOT_RECRUITING` | `2024-01-09` | `15` | Neuralink Corp |
| `src-p806-ct-synchron-command` | `NCT05035823` | `ACTIVE_NOT_RECRUITING` | `2022-04-27` | `6` | Synchron Medical, Inc. |
| `src-p806-ct-braingate2-speech` | `NCT06094205` | `RECRUITING` | `2023-10-16` | `2` | Leigh R. Hochberg, MD, PhD. |
| `src-p806-ct-paradromics-connect` | `NCT07357428` | `RECRUITING` | `2026-03-31` | `2` | Paradromics |

---

## 4. Pillar B — Human–AI Symbolic Bandwidth, Wall-Socket `bits/J`, Latency & Context Fidelity (`4` Preregistered Rows)

Operationalizes **`P8.05` `H2`/`H3` falsification thresholds** directly on audited full-system energy, effective multi-hop context fidelity, sample-efficiency budgets, and human sensory ingestion ceilings:

| `forecast_id` | Horizon | Resolution Date | `p [low, high]` | Empirical Baseline & Threshold |
| :--- | :---: | :---: | :---: | :--- |
| `fcst-pre-llm-wallsocket-100bpj-250ms-2030` | `2029_2030` | `2030-12-31` | **`0.34 [0.18, 0.52]`** | Full server wall-socket `>=100 bits/J` + `<250 ms` P99 TTFT (vs. GPU-TGP-only `13.68–36.95 bits/J`, dense `1.00 bits/J`, brain speech `1.96 bits/J`) |
| `fcst-pre-llm-ruler-1m-95pct-2029` | `2029_2030` | `2029-12-31` | **`0.52 [0.34, 0.70]`** | `>=2` distinct-org models `>=95%` uncached `1M`-token RULER (vs. `Mixtral 44.5%` at `128K` = `0.4944x`) |
| `fcst-pre-lowdata-1b-40w-adult-transfer-2032` | `2031_2035` | `2032-12-31` | **`0.11 [0.04, 0.24]`** | `<=1B` words + `<=10^{15}` egocentric bits at `<=40 W` (vs. `50T` tokens / `232.67 MW` training peak) |
| `fcst-pre-noninvasive-reading-500wpm-rct-2035` | `2031_2035` | `2035-12-31` | **`0.09 [0.03, 0.20]`** | Replicated RCT (`n>=200`): `>500 wpm` verbatim reading at `<=5%` comprehension loss (`Rayner 2016` ceiling) |

---

## 5. Pillar C — Augmented Productivity RCTs, Cognitive Deskilling vs. Amplification & Calibration (`5` Preregistered Rows)

Directly operationalizes **`P8.04` / `P8.05` `H5` verification-loop asymmetry**, ensuring every forecast resolves strictly against non-retracted peer-reviewed RCTs (excluding quarantined records flagged in Pass `4bh`):

| `forecast_id` | Horizon | Resolution Date | `p [low, high]` | Empirical Baseline & Threshold |
| :--- | :---: | :---: | :---: | :--- |
| `fcst-pre-metr-mature-repo-rct-20pct-2028` | `2027_2028` | `2028-12-31` | **`0.46 [0.28, 0.64]`** | Replicated mature-repo dev RCT `>=+20%` speedup (`95% CI > 0%`) vs. `Becker/METR 2025` `-18.8%` |
| `fcst-pre-unguarded-llm-deskilling-majority-2029` | `2029_2030` | `2029-12-31` | **`0.68 [0.50, 0.82]`** | `>=50%` longitudinal unguarded-LLM RCTs (`n>=200`) showing `>=10%` skill loss or `>=10 pp` bias (`Bastani -17%`, `Shen -15.4%`, `Fernandes -20 pp`) |
| `fcst-pre-scaffolded-tutor-rct-15pct-2030` | `2029_2030` | `2030-12-31` | **`0.64 [0.46, 0.80]`** | `>=3` multi-semester (`>=12 wk`) scaffolded AI tutor RCTs `>=+15%` unassisted gain (`Kestin +133.3%`, `Bastani +127%`) |
| `fcst-pre-default-llm-calibration-retention-2030` | `2029_2030` | `2030-12-31` | **`0.18 [0.08, 0.34]`** | `>=3` default unforced LLM RCTs (`n>=500`) w/ `<=5 pp` calibration gap AND `>=+5%` retention (`P8.05 H5` bull falsifier) |
| `fcst-pre-us-college-attendance-minus50pct-2040` | `2036_2040_plus` | `2040-12-31` | **`0.12 [0.05, 0.24]`** | U.S. college-age postsecondary attendance `-50%` vs. `2011`; paired w/ `MC #4319` (`0.311`) |

---

## 6. Paired External Baseline Divergence (`Metaculus` SSR & `frontier_lab`)

| `question_cluster_id` | Our `p` | External Baseline (`forecaster_type`, `n`) | External `p [IQR]` | `Δ = Our - Ext` | Construct-Parity Note |
| :--- | :---: | :--- | :---: | :---: | :--- |
| `cluster-bci-brain-to-brain-2049` | `0.4200` | `MC #23937` (`metaculus_community`, `n=44`) | `0.7500 [0.25, 0.80]` | **`-0.3300`** | Wide `55 pp` IQR; cortical write-in bottleneck |
| `cluster-wbe-before-hlai-2040` | `0.0200` | `MC #372` (`metaculus_community`, `n=282`) | `0.0100 [0.003, 0.02]` | **`+0.0100`** | Tight agreement; `#372` open-ended vs. `2040` cap |
| `cluster-us-college-attendance-2040` | `0.1200` | `MC #4319` (`metaculus_community`, `n=15`) | `0.3110 [0.219, 0.38]` | **`-0.1910`** | Thin liquidity (`n=15`); licensing/signaling inertia |
| `cluster-bci-fda-elective-2035` | `0.0800` | `MC #2955` (`metaculus_community`, `n=69`, CDF) | `0.5218` (CDF, no IQR) | **`-0.4418`** | `P25=2030-09-05`, `P50=2035-07-16`, `P75=2040-12-31`; personal IDE/offshore implant != FDA healthy-consumer approval |
| `cluster-bci-fda-elective-2035` | `0.0800` | `fcst-lab-neuralink-elective-bci-2035` (`frontier_lab`, `E2`) | `0.7000 [0.55, 0.85]` | **`-0.6200`** | Qualitative JMIR `2019` founding thesis vs. Class III approval |

**Honest WAF / Uncached Exclusions (Zero Fabrication, Zero Bypass)**:
- **`Metaculus #40281`**: Returned HTTP `403` across standard User-Agents; excluded from both `sources.jsonl` and `forecasts.jsonl`.
- **`Metaculus #4966`** (`src-p806-mc-4966-neuralink-fda`): Live paced fetch did not return an unblocked cached HTML payload; retained honestly with `content_sha256: null` and **zero** fabricated crowd forecast row.
- **`NCT06041016`**: Returned HTTP `404` on `ClinicalTrials.gov` v2; excluded cleanly.

---

## 7. Balanced Retrospective Calibration & Qualitative Sensitivity Sweep

Within `cognitive_bandwidth_and_bci`, **`5` resolved retrospective rows** span both negative (`0`) and positive (`1`) outcomes (**base rate `3/5 = 0.600`**, non-degenerate):
- **Ring 3C Slice Proper Scores**: `meanBrier = 0.304983`, `meanLogLoss = 0.837241`, `BSS = -0.270762`, exact Murphy `REL = 0.104983`, `RES = 0.040000`, `UNC = 0.240000` (`checkResidual = 5.5511e-17`).
- **Combined 10-Domain Ledger (`14` resolved, base rate `6/14 = 0.428571`)**: `meanBrier = 0.289645`, `meanLogLoss = 0.778641`, `BSS = -0.182717`, exact Murphy `REL = 0.111073`, `RES = 0.066327`, `UNC = 0.244898` (`checkResidual = 1.1102e-16`).

| `forecast_id` | Forecaster Type | Tier | `y` | `p` | Brier | Log-Loss (`eps=1e-6`) |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| `fcst-retro-neuralink-first-human-2020` | `frontier_lab` (`neuralink`) | `E2` | **`0`** | `0.80` | `0.640000` | `1.609438` |
| `fcst-retro-metr-dev-exante-speedup-2025` | `economist_consensus` (`metr`) | `E2` | **`0`** | `0.80` | `0.640000` | `1.609438` |
| `fcst-retro-neuralink-prime-human-2024` | `frontier_lab` (`neuralink`) | `E2` | **`1`** | `0.80` | `0.040000` | `0.223144` |
| `fcst-retro-synchron-switch-safety-2023` | `frontier_lab` (`synchron`) | `E2` | **`1`** | `0.80` | `0.040000` | `0.223144` |
| `fcst-retro-mc-9551-neuralink-human-2025` | `metaculus_community` (`metaculus`) | `E1` | **`1`** | `0.5939` | `0.164917` | `0.521044` |

*(Snapshot caveat for `#9551`: final cached `recency_weighted.latest` reports `end_time: null` with `start_time = 2024-01-30T01:49:48Z`, ~3.2 hours (3h 12m 48s) after `actual_resolve_time = 2024-01-29T22:37:00Z`; cached `recency_weighted.history` (`114` entries) shows `fc: 109 -> 108 -> 111` and `median_norm: 0.2172 -> 0.2167 -> 0.2031`, and historical SSR entries omit `forecast_values` CDF bins, so `CDF(2025-01-01) = 0.5939` is explicitly disclosed as derived from the archived final `latest` community curve rather than a frozen mid-2023 snapshot.)*

### Qualitative `E2_DISCLOSED_QUALITATIVE` Sensitivity Sweep (`n = 4`, base rate `2/4 = 0.500`)

| Elicited Verbal-Commitment Mapping `p` | Mean Brier (`2` `0` / `2` `1`) | Mean Clipped Log-Loss | Interpretation |
| :---: | :---: | :---: | :--- |
| **`p = 0.70`** | **`0.290000`** | **`0.780324`** | Moderate high-prior mapping |
| **`p = 0.80`** *(canonical)* | **`0.340000`** | **`0.916291`** | Matches `P4.32` & `P5.09` convention |
| **`p = 0.90`** | **`0.410000`** | **`1.203973`** | Strict near-certainty mapping |

---

## 8. Six Steelmanned Counter-Evidence Pillars & Append-Only `v2` Revision Policy

1. **Rapid Microelectrode & Streaming Neuroprosthesis Scaling (Bull)**: `Neuralink PRIME` (`n=15`), `Paradromics Connect-One` (`NCT07357428`), `Littlejohn 2025`, `Wairagkar 2025`, and `Kunz 2025` inner-speech decoding could push invasive speech past `100 wpm` and `40 bits/s` ahead of our `0.56` / `0.26` priors.
2. **Non-Invasive Peripheral Wearables & Multi-Subject Decoders (Bull)**: `Kaifosh 2025` (`sEMG`) removes craniotomy risk for mass-market HCI, while wearable `OPM-MEG` and foundation decoders (`Défossez 2023`) could surprise upward against classical EEG skull/CSF limits (`Nunez & Srinivasan 2006`).
3. **Chronic Biophysical Degradation & Class III Regulatory Friction (Bear)**: Encapsulation, gliosis, micromotion impedance drift (`Baranauskas 2014`), and multi-year FDA safety follow-up keep healthy-elective approvals (`0.08`) far behind clinical rescue (`0.62`).
4. **Wall-Socket Energy & Context Retention Realism (Bear)**: GPU-TGP-only MoE figures (`13.68–36.95 bits/J`) exclude host CPU, HBM, and cooling overhead (`~1.3–1.5x`); zero continuous MLPerf wall-socket `bits/J` disclosures exist yet, and long-context multi-hop recall still lags marketed windows.
5. **Dual-Sided Cognitive Prosthetic UX Variance (Both)**: Identical LLMs drive `+127%` to `+133.3%` gains under scaffolded verification (`Bastani 2025`, `Kestin 2025`) yet `-15.4%` to `-38.8 pp` unassisted harm/overconfidence under unguarded UX (`Shen & Tamkin 2026`, `Fernandes 2025`, `Becker/METR 2025`).
6. **Construct & Elicitation Sensitivity (Methodological)**: `E2_DISCLOSED_QUALITATIVE` mappings depend on chosen `p ∈ [0.70, 0.90]`, and thin Metaculus markets (`#4319` `n=15`, `#23937` `n=44`) carry wide finite-sample uncertainty.

**Append-Only `v2` Revision & Falsification Policy**: Existing `P8.06` rows in `data/audits/forecasts.jsonl` are **never overwritten** after registration. Any post-2026 probability update (e.g., following an FDA PMA approval, a replicated mature-repo coding RCT, or an audited wall-socket `>=100 bits/J` MLPerf submission) MUST be appended as a new dated `-v2` `forecast_id` sharing the same `question_cluster_id` and referencing its new parent Git SHA. **Bull Falsification Trigger**: `>=2` invasive speech trials hit `>=100 wpm` at `<5%` WER + `1` FDA clinical PMA before `2029`, wall-socket LLMs hit `>=100 bits/J` at `<250 ms` P99 TTFT, OR `>=3` unforced default LLM RCTs (`n>=500`) show `<=5 pp` calibration gap and `>=+5%` retention by `2030`. **Bear Confirmation Trigger**: portable endogenous non-invasive BCI remains `<20 bits/s`, healthy-elective FDA approval remains ungranted through `2035`, and `>=50%` of longitudinal unguarded LLM RCTs report `>=10%` skill loss or `>=10 pp` bias through `2029`.

---

## 9. Post-Convergence `W1–W4` Status & Handoff to `P9`, `P10` & Observatory Lens 10

- **Phase 8 Implementation (`6 / 6`) & Convergence Waves `W1–W4` Complete (`0.8.0-phase8`)**: All `219` Phase 8 sources carry local `.md` coverage (`phase8-cards`, `1` `CC0-1.0` open-card + `218` digests = `2,613/2,613 = 100.0%`), `content/cognition/README.md` + `brain-subsystems-and-bci-catalog.md` cover `12/12` subsystems & `12` Wave 1 `bw-w1-*` rows, `mech-evolutionary-recency-inverse-moravec-prosthetic` is upgraded to `empirically_observed`, cross-ring summaries are synced, **`inventory:phase8`** ([`phase8-coverage-inventory.md`](../audits/phase8-coverage-inventory.md)) locks **`0 / 2,118` `unfilled_gap`** (`7` domains, `355` entities), Validator **Pass `4bk`** locks consolidated Wave 1–4 invariants permanently, and FAIR metadata is synced at **`0.8.0-phase8`** — ready for Phase 8 Hostile Red-Team (`R1/4`).
- **Downstream Consumers**:
  - **Ring 3D (`P9.01–P9.06`, *Paper IX*)**: Inherits calibrated verification-loop & offloading forecasts (`fcst-pre-unguarded-llm-deskilling-majority-2029`, `fcst-pre-default-llm-calibration-retention-2030`) for neuromodulatory drive and active-inference niche-construction loops.
  - **Paper X & Python Stats (`P10.06`, `P10.09`, `P10.17`)**: Ingests `v_cognition_forecast_scorecard` + `score-forecasts --json` `cognitionSlice` directly into Bayesian regime updating and joint `Paper X` scorecard tables.
  - **Observatory (`P11.08`, Lens 10)**: Visualizes paired `question_cluster_id` spreads, balanced `0`/`1` retrospective Murphy decomposition, and qualitative `[0.70, 0.80, 0.90]` sensitivity bars without cross-horizon pooling.
