# Power-ESS Lock-In vs. Cooperative & Commons Equilibria — Balanced 21-Case Ledger (`P9.03`)

> **Ring / Paper**: Ring 3D — *Paper IX: Neurochemical Drives, Performative Niche Construction & Evolutionary Power Equilibria*
> **Canonical Assets**: `data/evolutionary-dynamics/niche-construction-equilibria.jsonl` (`21` rows; `P9.03` completed the prior `59`-table manifest — live post-W1/W2/W3 state: **`61/67`** canonical tables populated) · SQLite View `#72 v_niche_construction_equilibria` (`76` SQL / `77` JSON exports live) · Validator Pass `4bn` · Adapter `#66` (`evolutionary-equilibria-ledger`) · Paper XII Finding `#97`
> **Provenance**: `86/86` live-verified, DOI-locked, SHA-256-hashed OpenAlex `CC0-1.0` works (`1964-07-01` to `2024-11-27`, **`355,188`** cumulative live citations, mean **`4,130.1`**, `0` URL collisions preserving `dup_urls = 4` exact, `storage_mode: structured_digest_only`, `86/86` local grounded digests under `content/sources/digests/p903-*.md` emitted by Wave 2 `phase9-cards.ts`)
> **Analytical Boundary**: Strictly academic evolutionary game theory, institutional economics, and corporate-governance research. Zero clinical/psychiatric Actor labeling (Goldwater Rule), zero pop-neuroscience clichés, and never financial, trading, or portfolio guidance. Note: `mech-performative-niche-construction-power-ess` was held at `structural_hypothesis` through `P9.03–P9.06` and upgraded to **`empirically_observed`** in Phase 9 Convergence Wave 3 (`18` `src-p9*` IDs, `4` linked blockers).

---

## 1. Executive Synthesis

Empirical evidence across six nested organizational scales — from primate dominance contests to sovereign semiconductor ecosystems — falsifies **both** naïve extremes:

1. **Pure Power-ESS Fatalism Fails**: Concentrated incumbency, resource-holding-potential (RHP) feedback, endogenous sunk-cost escalation, dual-class charters, and security-dilemma arms races do **not** trap every domain in permanent unilateral dominance. Durable cooperative equilibria reliably emerge when Nowak reciprocity ratios hold, Ostrom polycentric boundaries and graduated sanctions stay intact, enforceable copyleft (`GPLv2`) or mandatory licensing decrees redirect competitive investment upstream, or low-cost physical-input verification anchors international treaties (`Montreal Protocol`, `IAEA`/NPT containment).
2. **Frictionless Commons Optimism Also Fails**: Decentralized commons, open-source peer production, open-weight releases, and voluntary safety summits do **not** self-sustain unconditionally. `Cox et al. (2010)` document empirical boundary and scaling failures across 91 CPR studies; `Halfaker et al. (2013)` measure steep newcomer-retention decline on Wikipedia once anti-vandalism rules calcified; `Guess et al. (2023)` and `Nyhan et al. (2023)` puncture simple short-run feed-polarization determinism; `Kapoor et al. (2024)` and `Eiras et al. (2024)` quantify irreversible dual-use proliferation risk on open weights; and non-binding AI safety summits face acute defection incentives absent verifiable compute governance.

Populating **`niche-construction-equilibria.jsonl`** with exactly **`21`** balanced empirical and game-theoretic cases — **`7` `power_ess_lock_in`**, **`7` `cooperative_or_commons_equilibrium`**, and **`7` `contested_mixed_regime`** across **`6/6` `NicheDomainScaleSchema` scales** and **`18/18` non-empty `(domain_scale × equilibrium_polarity)` full-factorial cells** — completed the prior `59`-table manifest at `P9.03` (live post-W1/W2/W3 state: **`61/67`** populated canonical tables, `15/15` modern institutional cases linked to `orgs.yaml` incl. `+7` Wave 1 stewards) with zero pooled scalar "dominance/cooperation score."

---

## 2. Master `6 × 3` Full-Factorial Case Ledger (`21` Rows, Live SQLite `v_niche_construction_equilibria`)

Every case carries all four `P9.02` §9 handoff tags embedded inside `.strict()` canonical prose fields: **Liebowitz–Margolis lock-in degree** (`1st`/`2nd`/`3rd`/counter-lock-in), **environment update timescale** ($\gamma$), **imitation/transmission channel** (`prestige`/`conformist`/`coercive`/`mimetic`/critical social learning), and **dynamical stability regime** ($\theta_{\text{PS}}$ stabilizing vs. oscillatory/contested/escape).

| # | `case_id` | `domain_scale` | `equilibrium_polarity` | Tier | `P9.02` Handoff Tags (L-M / $\gamma$ / Channel / Dynamics) | `src-p903-*` | Orgs |
| :---: | :--- | :--- | :--- | :---: | :--- | :---: | :---: |
| 1 | `case-primate-dominance-rhp-ess` | `biological_primate` | `power_ess_lock_in` | `E4` | `2nd-degree` / medium $\gamma$ / conformist + winner-loser / stabilizing $\theta_{\text{PS}}$ | `4` | `0` |
| 2 | `case-nowak-five-rules-reciprocity` | `biological_primate` | `cooperative_or_commons_equilibrium` | `E4` | `counter-lock-in` / medium $\gamma$ / reputation + kin assortment / stabilizing cooperation | `5` | `0` |
| 3 | `case-reverse-dominance-third-party-sanctions` | `biological_primate` | `contested_mixed_regime` | `E4` | `2nd-degree contested` / medium $\gamma$ / coalition + normative sanction / oscillatory | `5` | `0` |
| 4 | `case-hereditary-elite-olson-sclerosis` | `cultural_intergenerational` | `power_ess_lock_in` | `E4` | `3rd-degree` / slow intergenerational $\gamma$ / coercive + prestige / stabilizing $\theta_{\text{PS}}$ until shock | `5` | `0` |
| 5 | `case-ostrom-polycentric-cpr-commons` | `cultural_intergenerational` | `cooperative_or_commons_equilibrium` | `E4` | `counter-lock-in` / slow institutional $\gamma$ / critical social learning + graduated sanctions / stabilizing commons | `5` | `0` |
| 6 | `case-mertonian-science-vs-publisher-enclosure` | `cultural_intergenerational` | `contested_mixed_regime` | `E4` | `3rd-degree contested` / slow tenure $\gamma$ / prestige selection vs. OA norm / contested | `3` | `0` |
| 7 | `case-hyperscaler-capex-compute-oligopoly` | `corporate_capital_markets` | `power_ess_lock_in` | `E4` | `3rd-degree sunk-cost` / medium `3-6 yr` $\gamma$ / mimetic + prestige scaling race / stabilizing $\theta_{\text{PS}}$ w/ Hopf risk | `4` | `7` |
| 8 | `case-dual-class-founder-voting-entrenchment` | `corporate_capital_markets` | `power_ess_lock_in` | `E4` | `3rd-degree governance` / slow charter $\gamma$ / mimetic IPO template / stabilizing $\theta_{\text{PS}}$ | `4` | `6` |
| 9 | `case-open-standards-consortia-bell-decree` | `corporate_capital_markets` | `cooperative_or_commons_equilibrium` | `E4` | `1st-degree commons` / medium committee $\gamma$ / consensus + mandatory licensing / stabilizing cooperative | `4` | `3` |
| 10 | `case-antitrust-breakups-vs-reverse-acquihire` | `corporate_capital_markets` | `contested_mixed_regime` | `E3` | `2nd-degree contested` / slow litigation vs. fast deal $\gamma$ / coercive vs. mimetic arbitrage / oscillatory | `4` | `8` |
| 11 | `case-proprietary-data-flywheel-api-moat` | `algorithmic_performative_ml` | `power_ess_lock_in` | `E4` | `3rd-degree flywheel` / fast telemetry $\gamma$ / automated feedback + tacit coordination / stabilizing $\theta_{\text{PS}}$ | `3` | `3` |
| 12 | `case-open-eval-benchmarks-reproducible-ml` | `algorithmic_performative_ml` | `cooperative_or_commons_equilibrium` | `E4` | `counter-lock-in` / fast release $\gamma$ / critical social learning + open verification / stabilizing commons | `5` | `5` |
| 13 | `case-goodhart-benchmark-gaming-and-feed-rcts` | `algorithmic_performative_ml` | `contested_mixed_regime` | `E4` | `2nd-degree drift` / fast training/feed $\gamma$ / conformist metric chasing vs. holdout RCTs / oscillatory | `4` | `3` |
| 14 | `case-open-core-relicensing-open-washing` | `open_source_commons` | `power_ess_lock_in` | `E4` | `2nd-degree enclosure` / medium release $\gamma$ / mimetic relicensing + open-washing / stabilizing $\theta_{\text{PS}}$ | `4` | `1` |
| 15 | `case-linux-kernel-copyleft-peer-production` | `open_source_commons` | `cooperative_or_commons_equilibrium` | `E4` | `counter-lock-in` / medium kernel $\gamma$ / prestige meritocracy + GPLv2 reciprocity / stabilizing commons | `4` | `1` |
| 16 | `case-wikipedia-collaborative-knowledge-commons` | `open_source_commons` | `cooperative_or_commons_equilibrium` | `E4` | `counter-lock-in` / fast edit-patrol $\gamma$ / norm-guided peer review + CC-BY-SA / stabilizing w/ churn limit | `4` | `1` |
| 17 | `case-open-weight-deepseek-qwen-margin-squeeze` | `open_source_commons` | `contested_mixed_regime` | `E4` | `counter-lock-in vs. SPOF` / fast `6-12 mo` distillation $\gamma$ / prestige + strategic margin squeeze / contested | `4` | `6` |
| 18 | `case-moloch-multipolar-ai-arms-race` | `geopolitical_multipolar` | `power_ess_lock_in` | `E4` | `3rd-degree security dilemma` / fast escalation $\gamma$ / coercive + mimetic race / destabilizing race | `4` | `7` |
| 19 | `case-montreal-iaea-cern-verification-treaties` | `geopolitical_multipolar` | `cooperative_or_commons_equilibrium` | `E3` | `counter-lock-in` / slow treaty $\gamma$ / trade-sanction + physical verification / stabilizing cooperative | `5` | `3` |
| 20 | `case-sovereign-silicon-autarky-dual-stack` | `geopolitical_multipolar` | `contested_mixed_regime` | `E4` | `2nd/3rd-degree dual-stack` / slow `5-10 yr` fab $\gamma$ / coercive state subsidy / contested | `4` | `6` |
| 21 | `case-voluntary-ai-summits-vs-race-defection` | `geopolitical_multipolar` | `contested_mixed_regime` | `E3` | `2nd-degree contested` / medium `1-2 yr` summit/RSP $\gamma$ / mimetic pledges vs. compute verif / oscillatory | `4` | `9` |

*Ledger invariants verified in live SQLite*: `21` unique `case_id`s · `7/7/7` exact polarity symmetry · `6/6` scales · `18/18` non-empty `(domain_scale × equilibrium_polarity)` cells · **`15/15` modern institutional cases org-linked** (`6/6` biological/cultural `[]`) · `86/86` unique `src-p903-*` sources linked (`88` case-source edges: `farrell-newman-2019-weaponized` shared across C18 & C20; `askell-2019-ai-cooperation` shared across C18 & C21) · `0` unreferenced sources · `0` cross-phase source bleed · `min_src = 3`, `max_src = 5`. *(Note: View `#73 v_power_equilibria_panel` orders rows alphabetically by `(scale_order, polarity_order, case_id)`, placing `case-dual-class-founder-voting-entrenchment` ahead of `case-hyperscaler-capex-compute-oligopoly`.)*

---

## 3. Live Cross-Ring SQLite Empirical Grounding

To prevent cross-phase replay drift on existing card adapters (`ring1b-cards` and `phase4..8-cards`), all cross-ring empirical benchmarks appear strictly in curated prose and `empirical_indicator_summary` — never inside `niche_construction_equilibria.source_ids` or Finding `#97`:

| Cross-Ring Prerequisite View | Live SQLite Metric (`2026-12-30`) | Ring 3D Equilibrium Implication |
| :--- | :--- | :--- |
| `v_corporate_financials_panel` (`P4.12`) | Peak reported CapEx: **Amazon `$131.82B`** (`131.819`), **Microsoft `$115.95B`** (`115.948`), **Alphabet `$91.45B`** (`91.447`), **Meta `$69.69B`** (`69.691`), **Oracle `$55.66B`** (`55.663`) | Anchors C07 Shaked–Sutton endogenous sunk-cost barrier alongside `3–6 yr` GPU depreciation cycles. |
| `v_antitrust_acquihire_rulings` (`P4.17`) | **`10`** curated antitrust & reverse-acquihire enforcement/deal milestones | Grounds C10 slow-litigation vs. fast IP-license-plus-hire regulatory arbitrage oscillation. |
| `v_figure_stance_shifts` (`P6.05`) | **`81`** audited shifts across `59/59` figures: `safety_vs_speed` **`6/18`** reversed, `nonprofit_vs_forprofit` **`5/10`** reversed, `regulatory_posture` **`5/11`** reversed, `open_vs_closed_weights` **`4/16`** reversed, `robotics_timelines` **`3/8`** reversed, `labor_displacement` **`1/8`** reversed, `china_export_controls` **`0/10`** reversed | Connects C08 charter/mission entrenchment and C21 voluntary-RSP softening directly to revealed behavior. |
| `v_china_parallel_stack_audit` (`P7.04`) | **`19`**-node global hardware SPOF DAG | Bounds C17 open-weight margin squeeze and C20 sovereign dual-stack autarky costs. |
| `v_neuromodulatory_loops` (`P9.01`) | **`10`** conserved neuromodulatory drive circuits (`7/7` classes, `4/4` tiers) | Grounds biological winner-loser / status / prefrontal-sanction priors in C01–C03 without pop-science reductionism. |

---

## 4. Six-Scale Comparative Deep Dives

### 4.1 Biological & Primate Hierarchies (`C01–C03`)
Asymmetric Hawk–Dove/Bourgeois contests (`Maynard Smith & Price 1973`; `Parker 1974`) combined with winner-loser contest modulation (`Hsu et al. 2006`) show why hierarchies minimize acute fighting costs once RHP priors stabilize (`C01`). Yet fitness is never reducible to alpha coercion (`Silk 2007`): Nowak's five mathematical rules (`Hamilton 1964`; `Trivers 1971`; `Axelrod & Hamilton 1981`; `Nowak & Sigmund 1998`; `Nowak 2006`) establish exact cooperation-invasion thresholds (`C02`), while reverse-dominance coalitions, post-conflict reconciliation, and coordinated punishment (`Boehm 1993`; `de Waal 2000`; `Fehr & Gächter 2002`; `Boyd et al. 2010`; `Gavrilets 2012`) demonstrate oscillatory leveling when sub-coalitions communicate cheaply (`C03`).

### 4.2 Cultural & Intergenerational Institutions (`C04–C06`)
Slow intergenerational $\gamma$ turns short-run advantages into durable institutional sclerosis when small coalitions capture statutory entry barriers (`Olson 1965`; `Acemoglu & Robinson 2008`; `Borgerhoff Mulder et al. 2009`; `Clark 2014`; `Scheidel 2017`; `C04`). By contrast, `Ostrom (1990, 2010)` and `Dietz, Ostrom & Stern (2003)` catalog how bounded user communities escape `Hardin (1968)` depletion via graduated sanctions and nested monitoring (`C05`). Scientific publishing (`C06`) exemplifies the mixed middle: Mertonian priority norms (`Dasgupta & David 1994`) coexist with top-five publisher consolidation exceeding 50% of digital output (`Larivière et al. 2015`) alongside expanding but incomplete OA uptake (`Piwowar et al. 2018`).

### 4.3 Corporate Capital Markets (`C07–C10`)
Frontier AI compute scaling maps directly onto `Shaked & Sutton (1987)` / `Sutton (2007)` endogenous sunk-cost industries (`Korinek & Vipra 2024`; prose cross-ref canonical `Autor 2020`), magnified by rising aggregate markups (`De Loecker et al. 2020`; `C07`). Dual-class charters (`Masulis et al. 2009`; `Gompers, Ishii & Metrick 2010`; `Bebchuk & Kastiel 2017`) insulate control from economic cash-flow exposure (`C08`). Yet capital markets also host counter-lock-in institutions: IETF/W3C consensus standards (`Lerner & Tirole 2006`; `Simcoe 2012`; `Farrell & Simcoe 2012`) and the 1956 Bell Labs consent decree measurably seeded follow-on innovation (`Watzinger et al. 2020`; `C09`), while modern antitrust enforcement oscillates against non-notifiable reverse-acquihire license-and-hire structures (`Kovacic & Shapiro 2000`; `Lamoreaux 2019`; `Baker 2019`; `Philippon 2019`; `C10`).

### 4.4 Algorithmic & Performative ML (`C11–C13`)
Closed API deployment converts usage telemetry into retraining advantage (`Farboodi et al. 2019`; `Prüfer & Schottmüller 2021`) alongside simulated tacit Q-learning pricing coordination (`Calvano et al. 2020`; `C11`). Open scientific tooling — `arXiv` (`Ginsparg 2011`), `PyTorch` (`Paszke et al. 2019`, `70,799` live cites), `Transformers` (`Wolf et al. 2020`, `18,907` live cites), methodological critique (`Lipton & Steinhardt 2019`), and `HELM` (`Liang et al. 2023`) — provides the strongest empirical counter-commons in modern ML (`C12`). Meanwhile `Strathern (1997)` Goodhart drift, `ImageNetV2` distribution-shift drops (`Recht et al. 2019`), and 2020 U.S. election Facebook/Instagram feed RCTs (`Guess et al. 2023`; `Nyhan et al. 2023`) expose an oscillatory contest between metric optimization and independent experimental auditing (`C13`).

### 4.5 Open-Source & Open-Weight Commons (`C14–C17`)
Commercial hybrid open-core strategies (`Lerner & Tirole 2002`; `West 2003`) increasingly intersect with AI open-washing (`Liesenfeld & Dingemanse 2024`; `Widder et al. 2024`), releasing downloadable weights while withholding training recipes or restricting cloud monetization (`C14`). Genuine peer-production counter-equilibria split cleanly across **Linux `GPLv2` copyleft reciprocity** (`Benkler 2002`; `von Hippel & von Krogh 2003`; `Shah 2006`; `Hoffmann et al. 2024`; `C15`) and **Wikipedia `CC-BY-SA` knowledge commons** (`Giles 2005`; `Kittur & Kraut 2008`; `Greenstein & Zhu 2012`; `Halfaker et al. 2013`; `C16`). Permissive open-weight models (`DeepSeek`/`Qwen`; prose cross-ref canonical `DeepSeek-R1 2025` `W4414281281`, Ring 3A `P7.04`, Ring 4 `P4.28`) sit squarely in `contested_mixed_regime`: they compress API margins rapidly over `6–12 mo` distillation cycles while remaining anchored to upstream hardware SPOFs and raising irreversible marginal-risk externalities (`Bostrom 2017`; `Bommasani et al. 2023`; `Kapoor et al. 2024`; `Eiras et al. 2024`; `C17`).

### 4.6 Geopolitical Multipolar Regimes (`C18–C21`)
Security-dilemma offense-defense dynamics (`Jervis 1978`), formal AI racing models (`Armstrong, Bostrom & Shulman 2016`), weaponized network interdependence (`Farrell & Newman 2019`), and cooperation-barrier theory (`Askell et al. 2019`) define the multipolar defection trap (`C18`). Self-enforcing multilateral treaties (`Keohane 1984`; `Barrett 1994`; `Murdoch & Sandler 1997`; `Ostrom 2010`; `Sagan 2011`) prove durable only when tied to observable physical chokepoints, viable substitutes, and credible trade penalties (`C19`). Export controls and industrial policy (`Krugman 1991`; `Juhász, Lane & Rodrik 2024`; `Goldberg et al. 2024`) trade agglomeration efficiency for parallel dual-stack resilience (`C20`), while voluntary AI safety summits and RSPs oscillate against racing pressure unless paired with hardware-enabled compute verification (`Shavit 2023`; `Anderljung et al. 2023`; `Sastry et al. 2024`; `C21`).

---

## 5. Symmetric Steelmanned Counter-Evidence

Every single row in `niche-construction-equilibria.jsonl` enforces `steelmanned_counter_explanation >= 100` chars critiquing its **own** headline polarity:

### 5.1 Strongest Counter-Evidence Against `power_ess_lock_in` Hypotheses
- **Contestability & Depreciation Traps (`C07`)**: Multi-tens-of-billions CapEx with `3–6 yr` GPU useful lives resembles telecom-fiber or DRAM overbuild cycles where fierce rivalry and algorithmic deflation destroy incumbent ROIC; `De Loecker et al. (2020)` markup estimates also face intangible-capital accounting critiques.
- **Early-Stage Founder Governance Value (`C08`)**: `Kim & Michaely (2018)` document valuation premiums for *young* multi-class firms funding idiosyncratic R&D undervalued by short-horizon markets, while index pressure and voluntary sunset clauses constrain perpetual entrenchment.
- **Primate & Historical Mobility Limits (`C01`, `C04`)**: Affiliative social bonds independently drive fitness (`Silk 2007`), high-rank costs erode alpha longevity, `Clark (2014)` surname regressions face group-mean confounding critiques, and postwar democratic redistribution compressed inequality without wartime leveling.
- **Data-Flywheel Diminishing Returns & Open Tooling (`C11`, `C14`)**: Synthetic verifiable RL environments let entrants leapfrog raw telemetry; real-world confirmation of `Calvano (2020)` tacit Q-learning collusion outside stylized simulations remains contested; even imperfect open-weight licenses expand developer privacy and price competition.
- **Cold War Restraint & Tort Liability (`C18`)**: Self-interested avoidance of mutual ruin produced binding `SALT`/`START`/`INF` arms-control regimes, and commercial tort/reputational liability imposes real brakes on reckless deployment.

### 5.2 Strongest Counter-Evidence Against `cooperative_or_commons_equilibrium` & Open-Weight Optimism
- **Ostrom Scale & Boundary Fragility (`C05`, `C19`)**: `Cox et al. (2010)` document real failures across 91 CPR cases when global externalities (atmospheric carbon, software replication inside dual-use clouds) break clear user boundaries; `Murdoch & Sandler (1997)` show Montreal Protocol succeeded partly because commercial CFC substitutes already existed, while `Barrett (1994)` proves self-enforcing treaties stay shallow when abatement costs soar.
- **Wikipedia Churn & Linux Corporate Concentration (`C15`, `C16`)**: `Halfaker et al. (2013)` show rigid anti-vandalism automation drove steep newcomer-retention collapse on Wikipedia; modern Linux relies predominantly on salaried corporate kernel engineers and faces maintainer-burnout/bus-factor fragility.
- **Short-Run Feed RCT Nulls & Benchmark Saturation (`C12`, `C13`)**: `Guess et al. (2023)` and `Nyhan et al. (2023)` intervened for only a few months inside already-sorted networks and cannot exclude multi-year cumulative effects; `Recht et al. (2019)` rank-order invariance tempers overfitting claims; static benchmarks saturate rapidly.
- **Open-Weight Safety Externalities & Hardware SPOF Dependence (`C17`, `C21`)**: `Kapoor et al. (2024)` and `Eiras et al. (2024)` document irreversible guardrail stripping and dual-use marginal risk once weights are public; training base open checkpoints remains tied to concentrated ASML/TSMC/NVIDIA stacks; and voluntary summits/RSPs risk cheap talk absent verification, while compute registries risk incumbent regulatory capture.

---

## 6. Bidirectional Falsification Matrix

| Domain Scale | Refutes `power_ess_lock_in` (Bull / Escape Threshold) | Refutes Frictionless Cooperation / Confirms Lock-In (Bear Threshold) |
| :--- | :--- | :--- |
| `biological_primate` | `n >= 10` wild species show zero prior-win carryover after mass control; uncoordinated punishment raises net welfare in `>= 80%` of societies. | Repeated-game experiments (`n >= 15` labs) fail to cut defection once `w`, `q`, or `k` crosses Nowak analytical thresholds. |
| `cultural_intergenerational` | Individual tax panels (`>= 5` OECD states, 4+ gens) show wealth elasticity `< 0.25` absent war/shock; top-5 publisher STEM share `< 25%`. | Global CPR panels (`n >= 50`, `>= 10M` actors) suffer `>= 5%` collapse without statutory backstop; closed journals recapture `> 75%` share. |
| `corporate_capital_markets` | Frontier AI unit margins stay negative/sub-WACC for `8` straight quarters; `>= 3` non-hyperscalers hold top-3 parity; `>= 60%` AI IPOs adopt single-class shares. | Compulsory licensing decrees across `>= 3` sectors cut total R&D patenting over `10 yr`; reverse-acquihire exits vanish only after statutory rule changes. |
| `algorithmic_performative_ml` | Public/synthetic-only labs match frontier enterprise reliability within `1.5%` across `>= 3` generations; dynamic secret evals show `<= 1 pp` gap. | `>= 70%` of frontier architectures leave arXiv/open frameworks for `3 yr`; multi-year randomized feed RCTs yield `>= 0.5 SD` polarization shifts. |
| `open_source_commons` | `>= 75%` of top-10 open-weight releases adopt OSI licenses + full data recipes by `2028`; open weights stay within `< 24 mo` of closed frontier. | Linux loses `>= 50%` server/cloud share or splits into `>= 4` incompatible forks; open weights lag `>= 36 mo` or trigger OECD weight bans. |
| `geopolitical_multipolar` | Binding inspector-verified frontier cap holds `>= 24 mo` w/ `0` major defections before `2032`; non-EUV domestic stacks reach `>= 75%` yield parity by `2030`. | Compute treaties miss `>= 80%` top-5 participation or miss `>= 2` `>= 10^26 FLOP` violations; voluntary RSPs fail threshold holds absent statute. |

---

## 7. OpenAlex `86/86` Citation Triangulation Summary

- **Live SQLite Snapshot (`2026-12-30`, Post-Wave 1–2)**: `n = 86` works · **`86/86` SHA-256 verified** (`0` null SHAs; `maxConcurrent: 2` / `minIntervalMs: 150` completely eliminated the burst `HTTP 429` observed at concurrency `6`) · `86/86` `storage_mode: 'structured_digest_only'` (`86/86` local grounded digests under `content/sources/digests/p903-*.md` emitted by Wave 2 `phase9-cards.ts`) · Date range **`1964-07-01` to `2024-11-27`** (`60.4` yr span; historical `>= 1900-01-01` floor) · Cumulative live citations: **`355,188`** · Mean: **`4,130.1`** · **`0` URL collisions** (`dup_urls = 4` exact across **`2,931`** live canonical sources, `2,931/2,931 = 100.0%` local `.md`; `2,803` at `P9.03` time).
- **Nine Locked Canonical OpenAlex DOI Redirects**: `Scheidel 2017` (`10.23943/9780691184319`), `Dietz/Ostrom 2003` (`10.2307/jj.41379766.17`), `Ostrom 2010` (`10.5040/9781666993905.ch-6`), `Kim 2018` (`10.67929/ecgi-fin-590-2019`), `Lerner & Tirole 2006` (`10.1257/000282806779468526`), `Philippon 2019` (`10.2307/j.ctv24w62m5`), `Liang 2023` (`10.1111/nyas.15007`), `Strathern 1997` (`10.1017/s1062798700002660`), `Krugman 1991` (`10.3386/w3275`).
- **Empty `authorships[]` Fallback**: `src-p903-keohane-1984-after-hegemony` (`W4237897854`) returns `authorships: []` from OpenAlex and falls back cleanly to `"Robert O. Keohane (Princeton University Press)"`.
- **Eight Caught Wrong-Paper DOI Traps (Banned in Unit Test)**: `10.2307/j.ctt1ww3v3v`, `10.2307/2098536`, `10.1257/jep.15.2.3`, `10.1111/1756-2171.12438`, `10.3386/w32057`, `10.1038/s42256-024-00881-z`, `10.1257/jep.34.4.3`, `10.1038/d41586-018-05434-0`.
- **Zero-Duplication Prose Cross-References (`2`)**: Canonical `autor-2020-superstar` (`W2611356021`) and `deepseek-r1-2025` (`W4414281281`) remain strictly in prose and are excluded from `src-p903-*` and Finding `#97`.

### Top-10 Most-Cited Works in `P9.03` (Live SQLite Snapshot)

| Rank | `source_id` | Published | Live Cites | Velocity (`/yr`) | `sha12` | Live OpenAlex Title |
| :---: | :--- | :---: | :---: | :---: | :---: | :--- |
| 1 | `src-p903-paszke-2019-pytorch` | `2019-12-08` | `70,799` | `13,902` | `e09e3fcd4dc2` | PyTorch: An Imperative Style, High-Performance Deep Learning Library |
| 2 | `src-p903-ostrom-1990-governing` | `1990-11-30` | `44,676` | `5,432` | `b317b4201ec0` | Governing the Commons: The Evolution of Institutions for Collective Action |
| 3 | `src-p903-hardin-1968-commons` | `1968-12-13` | `40,420` | `1,929` | `5004abb52c4d` | The Tragedy of the Commons |
| 4 | `src-p903-wolf-2020-transformers` | `2020-01-01` | `18,907` | `3,959` | `4dfc53e0f379` | Transformers: State-of-the-Art Natural Language Processing |
| 5 | `src-p903-krugman-1991-increasing` | `1991-06-01` | `16,693` | `1,413` | `093dc64470b8` | Increasing Returns and Economic Geography |
| 6 | `src-p903-hamilton-1964-kin` | `1964-07-01` | `15,824` | `443.5` | `0919227041c3` | The genetical evolution of social behaviour. I |
| 7 | `src-p903-olson-1965-collective` | `1965-01-01` | `15,791` | `661` | `e8fe2f5ce137` | The Logic of Collective Action: Public Goods and the Theory of Groups, With a New Preface and Appendix |
| 8 | `src-p903-axelrod-hamilton-1981` | `1981-03-27` | `13,211` | `605` | `8fb5958686b0` | The Evolution of Cooperation |
| 9 | `src-p903-trivers-1971-reciprocal` | `1971-03-01` | `12,856` | `521` | `8a8fd35265d3` | The Evolution of Reciprocal Altruism |
| 10 | `src-p903-maynard-smith-price-1973` | `1973-11-01` | `7,648` | `468` | `3e7e79101423` | The Logic of Animal Conflict |

---

## 8. Structural Explanation vs. Legal & Fiduciary Accountability Boundary

Identifying symmetric structural incentives — endogenous sunk-cost CapEx escalation (`C07`), dual-class control wedges (`C08`), reverse-acquihire regulatory arbitrage (`C10`), data-flywheel lock-in (`C11`), or security-dilemma escalation (`C18`) — **never diminishes or substitutes for legal, fiduciary, statutory, or antitrust accountability**. Explaining why a payoff landscape selects for dominant-strategy entrenchment is a positive analytical finding (descriptive economics / evolutionary game theory), whereas breach of fiduciary duty, disclosure omission, unlawful collusion, or antitrust violation are normative/statutory determinations assessed strictly under applicable public law. No clinical or psychiatric labels are attached to any individual or corporate actor (Goldwater Rule compliance).

---

## 9. Completed Downstream Phase 9 Suite (`P9.04` – `P9.06` & Waves `1–3`)

All downstream Ring 3D monographs and Convergence Waves `1–3` are complete *(see [Ring 3D Master Index](./README.md) and [10/10 Loops & 21/21 Equilibria Catalog](./neuromodulatory-loops-and-equilibria-catalog.md))*:

| Completed Step | Delivered Monograph / Artifact | `P9.03` Hook Fulfilled |
| :---: | :--- | :--- |
| **`P9.04`** | [structural-non-moralism-frontier-ai-capital.md](./structural-non-moralism-frontier-ai-capital.md) | Coupled `C07`/`C08`/`C10`/`C11`/`C17`/`C18`/`C21` directly against live Ring 2 (`P4.14`/`P4.17`/`P4.21`) and Ring 3B (`P6.05`/`P6.06`) records under §8's strict structural-vs.-accountability boundary. |
| **`P9.05`** | [replicator-dynamics-and-niche-lock-in.md](./replicator-dynamics-and-niche-lock-in.md) (`bun run analyze:power-equilibria [--json]`, View `#73`) | Calibrated coupled replicator + stateful-niche ODE phase boundaries directly against the `21` `v_niche_construction_equilibria` cases; Convergence Wave 3 upgrades `mech-performative-niche-construction-power-ess` to `empirically_observed`. |
| **`P9.06`** | [preregistered-power-equilibria-forecasts.md](./preregistered-power-equilibria-forecasts.md) (`28` forecasts, View `#76`) | Operationalized §6's quantitative falsification triggers (`< 24 mo` vs. `>= 36 mo`, CapEx/margin oscillation, dual-stack yield parity, treaty compliance, and charter reversals). |
