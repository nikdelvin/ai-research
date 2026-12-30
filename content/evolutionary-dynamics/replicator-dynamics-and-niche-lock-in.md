# Power-vs-Altruism Replicator Dynamics, Gaussian Trait Selection, and Performative Niche Lock-In (`P9.05`)

> **Ring / Paper**: Ring 3D · Paper IX (*Neurochemical Drives, Performative Niche Construction & Evolutionary Power Equilibria*)  
> **Step / Artifacts**: `P9.05` (`[THEORY]`, `2026-12-30`) · Analyzer: [`packages/cli/src/power-equilibria.ts`](../../packages/cli/src/power-equilibria.ts) (`bun run analyze:power-equilibria [--json]`) · View `#73`: `v_power_equilibria_panel` (`21` rows, `1:1`; **`76` SQL / `77` JSON exports live** post-`P9.06` / W1–W3) · Adapter `#68`: `evolutionary-replicator-theory` (`40/40` OpenAlex CC0 `structured_digest_only` digests via Wave 2 `phase9-cards.ts`, `76,775` citations) · Paper XII Finding `#99`: `find-replicator-dynamics-gaussian-tail-selection-and-niche-lock-in-thresholds-2026`  
> **Compliance & Scope Notice**: Strictly academic economic, game-theoretic, and mathematical research — never financial, legal, or portfolio guidance. Zero clinical/psychiatric characterizations of named individuals (Goldwater Rule), zero pop-neuroscience clichés, and zero scalar grand-mean pooling (`pooledPowerEquilibriumScore: null`).

---

## 1. Executive Theorem & Zero-Pooling Policy

This monograph formalizes the mathematical spine of `SPEC.md` §9.6 by coupling **replicator dynamics** (`Taylor & Jonker 1978`, `Schuster & Sigmund 1983`, `Hofbauer & Sigmund 2003`), **endogenous niche-construction lag** (`Weitz 2016` / `Tilman 2020`-style eco-evolutionary feedbacks; `Hauert et al. 2002`, `2007`), **performative prediction drift** (`Perdomo et al. 2020`), **Gaussian quantitative genetics and threshold cascades** (`Price 1970`, `Lande 1976`, `Lazear & Rosen 1981`, `Granovetter 1978`, `Schelling 1971`), and **`P9.04`'s Becker–Stigler–Bowles sanction equation** inside one deterministic, zero-dependency TypeScript solver (`bun run analyze:power-equilibria`).

**Core Theorem (Conditional Lock-In and Escape)**: Neither Power-ESS dominance nor frictionless cooperative escape is an unconditional law. Power-ESS lock-in (`(0, 0)`) is locally stable whenever combined enforceable net sanctions, cooperative assortment surplus, and open-weight margin compression fall short of incumbent unilateral arbitrage plus conformist bias. Conversely, global cooperative escape (`(1, 1)`) requires clearing the full temptation wedge—and when institutional niche adjustment lags replicator selection below an exact Hopf ceiling ($\gamma < \gamma_{\text{Hopf}}$), depleting niches enter persistent oscillatory regimes rather than converging cleanly.

**Zero-Pooling Policy (`pooledPowerEquilibriumScore: null`)**: Because equilibrium stability eigenvalues, Liebowitz–Margolis lock-in degrees, timescales $\gamma$, Gaussian tail shifts ($\sigma$), Ring 2 CapEx ratios, Ring 3A pricing ratios, and Ring 3B stance-reversal rates occupy non-commensurable mathematical units, the analyzer hard-codes `pooledPowerEquilibriumScore: null` and forbids constructing any composite 0–100 "Power-ESS Index."

---

## 2. Coupled Replicator–Niche ODE (`SPEC.md` §9.6), Jacobian Eigenvalues & Weitz–Tilman Hopf Bifurcation

Following `SPEC.md` §9.6, let $x(t) \in [0, 1]$ denote the share of actors adopting cooperative, commons, or open-protocol strategies (versus $1 - x(t)$ playing power-accumulating/extractive strategies), and let $\mathcal{E}(t) \in [0, 1]$ represent the institutional niche state ($\mathcal{E} = 0$: extractive/concentrated niche; $\mathcal{E} = 1$: cooperative/commons niche) relaxing toward $\mathcal{E}^*(x) = x$ at timescale rate $\gamma > 0$:

$$\dot{x} = x(1 - x)\,g(x, \mathcal{E}), \qquad \dot{\mathcal{E}} = \gamma\bigl(x - \mathcal{E}\bigr)$$

where the cooperative payoff differential is linearized explicitly over its canonical economic levers:

$$g(x, \mathcal{E}) = g_0 + g_x\,x + \alpha_{\mathcal{E}}\,\mathcal{E}$$

- $g_0 = s_{\text{net}} + \kappa_{\text{coop}} + \omega_{\text{ow}} - \Delta\pi_{\text{arb}} - \mu_{\text{conf}}$
- $g_x = 2\mu_{\text{conf}} + \delta_{TR}$
- $g_1 = g_0 + g_x + \alpha_{\mathcal{E}}$

Exact analytical $2 \times 2$ Jacobian evaluations govern all three equilibrium classes:

| Fixed Point | Condition | Exact Jacobian Eigenvalues | Stability Criterion |
| :--- | :--- | :--- | :--- |
| **Power-ESS `(0, 0)`** | Always exists | $\lambda_1 = g_0$, $\lambda_2 = -\gamma$ | Stable iff $s_{\text{net}} + \kappa_{\text{coop}} + \omega_{\text{ow}} < \Delta\pi_{\text{arb}} + \mu_{\text{conf}}$ |
| **Cooperative-ESS `(1, 1)`** | Always exists | $\lambda_1 = -g_1$, $\lambda_2 = -\gamma$ | Stable iff $s_{\text{net}} + \kappa_{\text{coop}} + \omega_{\text{ow}} + \mu_{\text{conf}} > \Delta\pi_{\text{arb}} - \delta_{TR} - \alpha_{\mathcal{E}}$ |
| **Interior `(x*, x*)`** | $x^* = -g_0 / (g_x + \alpha_{\mathcal{E}}) \in (0, 1)$ | Eigenvalues of $\begin{pmatrix} x^*(1-x^*)g_x & x^*(1-x^*)\alpha_{\mathcal{E}} \\ \gamma & -\gamma \end{pmatrix}$ | Saddle separatrix $x_{\text{crit}}$ if $g_x + \alpha_{\mathcal{E}} > 0$ ($\det < 0$); Hopf unstable focus if $g_x + \alpha_{\mathcal{E}} < 0$, $g_x > 0$, and $\gamma < \gamma_{\text{Hopf}}$ |

**Exact Hopf Timescale Ceiling**: When negative depleting niche feedback dominates ($\alpha_{\mathcal{E}} < -g_x$, so $\det(J) > 0$) and self-reinforcing conformism satisfies $g_x > 0$, the trace $\operatorname{tr}(J) = x^*(1 - x^*)g_x - \gamma$ crosses zero at:

$$\gamma_{\text{Hopf}} = x^*(1 - x^*)\,g_x$$

Below $\gamma_{\text{Hopf}}$, slow institutional adaptation trails fast strategic defection, producing persistent oscillatory commons cycles.

**Weitz–Tilman Eco-Evolutionary Verification**: In the companion solver `solveWeitzTilmanHopf` ($\dot{x} = x(1-x)[(1-n)(u_{C0}-u_{D0}) + n(u_{C1}-u_{D1}) + \sigma_x(x-x^*)]$, $\dot{n} = \gamma[n(1-n)(\theta_w x - (1-x)) - \delta_n(n-n^*)]$), the unbuffered baseline ($\sigma_x = \delta_n = 0$) reproduces an exact neutral center ($\operatorname{tr}(J) = 0$) with $x^* = 1/(1 + \theta_w)$ and $n^* = -(u_{C0}-u_{D0})/[(u_{C1}-u_{D1})-(u_{C0}-u_{D0})]$. Adding self-feedback $\sigma_x = 0.6$ and relaxation friction $\delta_n = 0.8$ (at $\theta_w = 1.5, u_{C0}=1.0, u_{D0}=0.4, u_{C1}=0.2, u_{D1}=1.0$) produces an exact sign flip across $\gamma_{\text{Hopf}} = 0.1800$: Hopf limit cycles for $\gamma = 0.10 < 0.18$ and damped spiral convergence for $\gamma = 0.68 > 0.18$.

---

## 3. Perdomo (`2020`) Contraction Ratio & Performative Welfare Wedge ($\theta_{\text{PS}} \neq \theta_{\text{PO}}$)

Repeated retraining against shifting distributions induced by prior deployments obeys the Banach contraction condition $\rho_{\text{RRM}} = \varepsilon\beta / \gamma_{\text{sc}}$ (`Perdomo et al. 2020`). Under the canonical quadratic-linear performative loss $\text{PR}(\theta) = \frac{1}{2}\gamma_{\text{sc}}\theta^2 - (z_0 + s\theta)\theta$:

- **Performatively stable fixed point** (naive repeated risk minimization ignoring distribution shift): $\theta_{\text{PS}} = z_0 / (\gamma_{\text{sc}} - s)$
- **Performatively optimal policy** (accounting explicitly for induced niche shift): $\theta_{\text{PO}} = z_0 / (\gamma_{\text{sc}} - 2s)$
- **Exact steady-state welfare wedge**: $\text{PR}(\theta_{\text{PS}}) - \text{PR}(\theta_{\text{PO}}) = \frac{1}{2}(\gamma_{\text{sc}} - 2s)(\theta_{\text{PS}} - \theta_{\text{PO}})^2 > 0$ for all $s \neq 0$

Live solver outputs (`solvePerdomoWedge`):

| Case | $\varepsilon$ | $\beta$ | $\gamma_{\text{sc}}$ | $s$ | $\rho_{\text{RRM}}$ | Contracts? | $\theta_{\text{PS}}$ | $\theta_{\text{PO}}$ | Welfare Wedge |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Moderate Shift | `0.40` | `0.60` | `1.00` | `0.25` | `0.24` | `true` | `1.3333` | `2.0000` | `0.1111` |
| High Shift (Still Contracting) | `0.70` | `0.90` | `1.00` | `0.35` | `0.63` | `true` | `1.5385` | `3.3333` | `0.4832` |
| Non-Contracting Regime | `1.20` | `1.00` | `1.00` | `0.30` | `1.20` | `false` | `1.4286` | `2.5000` | `0.2296` |

Even when repeated optimization converges (`contracts = true`), convergence lands strictly on $\theta_{\text{PS}}$ rather than $\theta_{\text{PO}}$, widening the welfare wedge as performative slope $s$ rises.

---

## 4. Gaussian Population Trait Selection, Inverse-Mills Tournaments, Granovetter Sweeps & Price–Lande Drift

To connect continuous strategic replicator shares to population heterogeneity in competitive ambition, risk tolerance, or coordination thresholds (`Price 1970`, `Lande 1976`, `Lande & Arnold 1983`, `Lazear & Rosen 1981`, `Malmendier & Tate 2009`, `Granovetter 1978`, `Schelling 1971`), `power-equilibria.ts` implements exact standard normal $\phi$, Abramowitz & Stegun `7.1.26` $\Phi$, Acklam $\Phi^{-1}$, and upper-tail inverse Mills ratio $\lambda(\alpha) = \phi(\alpha) / (1 - \Phi(\alpha))$.

**Inverse-Mills Upper-Tail Tournament Selection ($Z \sim \mathcal{N}(0, 1)$)**: Rank-order winner-take-most tournaments select disproportionately from the extreme right tail, shifting mean selected trait values sharply upward even when population means remain unchanged:

| Selected Upper Tail (`q`) | Cutoff $\alpha = \Phi^{-1}(1-q)$ | Expected Shift $\mathbb{E}[Z \mid Z > \alpha]$ |
| :--- | :---: | :---: |
| Top `10%` | `1.2816` | **`+1.7550 σ`** |
| Top `5%` | `1.6449` | **`+2.0627 σ`** |
| Top `1%` | `2.3263` | **`+2.6652 σ`** |
| Top `0.1%` | `3.0902` | **`+3.3669 σ`** |

**Price (`1970`) / Lande (`1976`) Intergenerational Cultural-Trait Drift**: For baseline $\mu = 0$, trait SD $\sigma = 1.0$, stabilizing-selection width $\omega = 1.5$, cultural heritability $h_c^2 = 0.5$, and niche optimum $\theta^* = 1.2$:

$$\Delta\mu_t = h_c^2\,\frac{\sigma^2}{\sigma^2 + \omega^2}\,(\theta^* - \mu_t) = 0.5 \times \frac{1.0}{3.25} \times 1.2 = +0.1846$$

**Granovetter (`1978`) Threshold-Variance Sweeps**: Solving the fixed point $r^* = \Phi((r^* - \mu_{\text{thresh}}) / \sigma_{\text{thresh}})$ at identical mean threshold $\mu_{\text{thresh}} = 0.25$ reveals non-trivial dispersion sensitivity:

| Threshold SD $\sigma_{\text{thresh}}$ | Equilibrium $r^*(0)$ | Equilibrium $r^*(1)$ | Bistable Gap | Cascaded ($\ge 0.5$)? |
| :---: | :---: | :---: | :---: | :---: |
| `0.5` | `0.9049` | `0.9049` | `0.0000` | `true` |
| `1.0` | `0.6586` | `0.6586` | `0.0000` | `true` |
| `1.5` | `0.5895` | `0.5895` | `0.0000` | `true` |

At low mean threshold (`0.25`), tighter dispersion concentrates mass below the cascade cliff, driving near-complete adoption (`0.9049`), whereas wide dispersion flattens the sigmoid toward `0.5` (`0.5895`). Conversely, at high mean threshold (`0.75`, verified in unit tests), tight dispersion (`0.2`) stalls adoption near zero while wide dispersion (`1.5`) unlocks partial mobilization.

---

## 5. Escape-Regime Decomposition: Nowak's Five Rules, Ostrom Commons & Becker–Stigler–Bowles Sanction Thresholds

Uniting Nowak's cooperation inequalities (`r*b > c`, `w > c/b`, `q*b > c`, `b/c > k`) with open-weight cost compression ($\omega_{\text{ow}} = 0.45$ lowering effective cost $c_{\text{eff}} = 1.0 - 0.45 = 0.55$ at $b = 4.0$) flips every cooperative inequality cleanly inside `nowakEscapeCheck`: kin (`r = 0.25`: $1.00 > 0.55$), direct (`w = 0.30 > 0.1375`), indirect (`q = 0.30 > 0.1375`), and network (`b/c_{\text{eff}} = 7.27 > k = 4`).

For institutional enforcement, `P9.04`'s **Becker–Stigler–Bowles net sanction formula** adds explicit crowding-out friction:

$$s_{\text{net}}(F) = p_{\text{detect}}\,F\,(1 - \lambda_{\text{capture}}) - \delta_{\max}\bigl(1 - e^{-F/F_{\text{scale}}}\bigr)\quad (F > 0), \qquad s_{\text{net}}(0) = 0$$

At canonical parameters (`p_detect = 0.35`, `captureLeakage = 0.25`, `crowdOutMax = 0.45`, `crowdOutScale = 1.0`, target escape barrier `1.35`):

| Fine $F$ | Gross Expected Fine | Crowding-Out Penalty $\delta_{\text{crowd}}$ | Net Sanction $s_{\text{net}}$ | Zone |
| :---: | :---: | :---: | :---: | :--- |
| `0.0000` | `0.0000` | `0.0000` | **`0.0000`** | Voluntary pledge zero ($F = 0$) |
| `0.5000` | `0.1312` | `0.1771` | **`-0.0458`** | **Crowding-out backfire zone** |
| `1.0000` | `0.2625` | `0.2845` | **`-0.0220`** | **Crowding-out backfire zone** |
| `1.1958` (`F*`) | `0.3139` | `0.3139` | **`0.0000`** | Break-even deterrence threshold |
| `6.8553` (`F_esc`) | `1.7995` | `0.4495` | **`+1.3500`** | Clears target arbitrage barrier |

This formalizes why *symbolic, under-calibrated penalties can perform strictly worse than zero regulation* by replacing intrinsic civic norms with a cheap purchasable price (`Sigmund et al. 2010`, `Sasaki et al. 2012`), and why regulatory capture leakage $\lambda_{\text{capture}}$ drives required $F_{\text{esc}}$ sharply upward.

---

## 6. Five Canonical Phase Scenarios & Deterministic RK4 Convergence Verification

Every closed-form scenario is cross-checked by deterministic fixed-step RK4 integration (`dt = 0.05`, `800` steps for fixed-point scenarios, `2,400` steps for Hopf cycles):

| Scenario | Closed-Form Phase | $x^*$ / $x_{\text{crit}}$ | $\gamma_{\text{Hopf}}$ | RK4 Final $x$ | RK4 Amp. | $\lvert x_{\text{RK4}} - x_{\text{exact}} \rvert$ |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| 1. Power-ESS Lock-In ($F = 0$) | `power_ess_lock_in` | `null` | `null` | `0.000000` | `0.2000` | `1.06e-17` |
| 2. Bistable Tipping Lock-In (below $x_{\text{crit}}$) | `bistable_tipping` | `0.333333` | `null` | `0.000000` | `0.2000` | `1.79e-09` |
| 3. Under-Calibrated Fine Backfire ($F = 0.50$) | `power_ess_lock_in` | `null` | `null` | `0.000000` | `0.3000` | `1.01e-14` |
| 4. Hopf Oscillating Commons ($\gamma = 0.08$) | `oscillatory_hopf` | `0.176471` | `0.138062` | `0.000295` | **`0.95896`** | cycle |
| 5. Statutory + Open-Weight Escape | `cooperative_escape` | `null` | `null` | `1.000000` | `0.8500` | `5.55e-16` |

All four boundary-convergent scenarios achieve RK4 parity errors $\le 1.79 \times 10^{-9}$ (far tighter than the `1e-3` tolerance), while Scenario 4 confirms sustained large-amplitude limit cycling (`0.9590`) directly below the closed-form ceiling $\gamma_{\text{Hopf}} = 0.138062$.

---

## 7. Live 21-Case `v_power_equilibria_panel` & Cross-Ring Calibration (`Ring 2`, `Ring 3A`, `Ring 3B`, `H1–H5`)

SQLite **View `#73 v_power_equilibria_panel`** projects all `21` `P9.03` equilibrium cases (`1:1`, `0` `'other'` classifications, `7/7/7` balanced polarities) alongside `10` Ring 3D neuromodulatory circuits:

- **Liebowitz–Margolis Lock-In Degree × Polarity**: `3rd_degree` = `5` `power_ess_lock_in` / `1` `contested_mixed_regime` / `0` `cooperative`; `2nd_3rd_mixed` = `1` `contested`; `2nd_degree` = `2` `power_ess` / `4` `contested`; `1st_degree` = `1` `cooperative`; `counter_lock_in` = `6` `cooperative` / `1` `contested` (*DeepSeek/Qwen open-weight margin squeeze*).
- **Timescale $\gamma$ × Polarity**: `fast` = `2/2/2`, `medium` = `3/3/2`, `slow` = `2/2/2`, `coupled_slow_fast` = `1` `contested` (*antitrust breakups vs. reverse-acquihire*).
- **Statutory / Sanction Flag**: `power_ess_lock_in = 0`, `cooperative = 4`, `contested = 3`. **Oscillatory / Contested Flag**: `power_ess_lock_in = 1`, `cooperative = 0`, `contested = 7`.

**Read-Only Cross-Ring Anchors (Direct Live Analyzer Invocations)**:
- **Ring 2 (`analyzeMacroDebt`)**: 5-hyperscaler True-TTM CapEx **`$709.807B`** (`3.77×` D&A `$188.466B`), latest-Q annualized CapEx **`$930.992B`**, uncommenced `ASC 842` leases **`$1,278.752B`**, exact net off-BS contingent pool **`$271.096B`** (`8` rows, `exactMatch: true`), `tier3Pv70ToEbitda: 2.60×`, `tier4NominalToEbitda: 3.14×`.
- **Ring 3A (`analyzeChinaStack`)**: paid API `WEST_CLOSED / CN_OPEN` ratios **`8.77×–40.32×`** (`125–134.9`: `40.32×`, `135–144.9`: `24.96×`, `145–154.9`: `8.77×`, `155–164.9`: `9.15×`), **`0` Chinese models in ECI `165+`**, and **`5/8` `L2 → L1` restricted license retreat** at ECI $\ge 155$ (vs. `3/8` permissive MIT).
- **Ring 3B (`analyzeStanceShifts` & `analyzeAgencyStructure`)**: **`81` shifts across `59/59` canonical figures** (`37` consistent, `20` evolved openly, `24` reversed/diverged); commercial principals reversed **`24/69` (`34.8%`)** vs. academic/safety **`0/12` (`0.0%`)** and `hardware_spof_steward` **`0/11` (`0.0%`)**; `nonprofit_vs_forprofit` `5/10`, `regulatory_posture` `5/11`, `safety_vs_speed` `6/18`; `117` multiplex edges; `3/3` dual-class/founder leverage tails (`oracle`, `meta-ai`, `coreweave`).

**Hypothesis Evaluation Table (`H1–H5`)**:

| ID | Hypothesis | Verdict |
| :---: | :--- | :---: |
| `H1` | 3rd-degree lock-in concentrates in Power-ESS vs. counter-lock-in in cooperative regimes | `supported` |
| `H2` | Slow niche-adjustment timescales induce contested oscillations under Hopf delay | `mixed_conditional` |
| `H3` | Voluntary pledges ($F=0$) and under-calibrated fines backfire via crowding-out | `supported` |
| `H4` | Open-weight margin compression lowers defection premium below frontier ECI `165+` | `mixed_conditional` |
| `H5` | Gaussian upper-tail tournament selection amplifies risk-seeking vs. mean population | `partially_supported` |

---

## 8. Six-Pillar Steelmanned Counter-Evidence

1. **Heavy-Tailed Pareto / Power-Law Distribution Challenge (`Gabaix 2009`)**: Empirical firm sizes, wealth, and frontier compute clusters obey Pareto power laws ($\alpha \approx 1.0\text{–}1.5$), not thin-tailed Gaussians. Thin-tailed Gaussian inverse-Mills shifts must therefore be interpreted strictly as conservative lower bounds on winner-take-most tail selection.
2. **Finite-Population Stochastic Drift & Small-`N` Frontier Oligopoly (`Nowak et al. 2004`, `Traulsen et al. 2005`, `Imhof et al. 2005`)**: Continuous replicator ODEs assume infinite well-mixed masses, whereas frontier AI comprises $N \approx 5\text{–}15$ labs where finite-`N` stochastic drift, fixation probability, and discrete boardroom decisions regularly override mean-field gradients.
3. **Network Topology & Committed-Minority Cascades (`Ohtsuki et al. 2006`, `Tarnita et al. 2009`, `Watts 2002`, `Centola et al. 2018`)**: Graph structure flips cooperation criteria ($b/c > k$), sparse random networks transmit discontinuous global cascades, and committed minorities near `~25%` can tip social conventions without crossing continuous well-mixed separatrices.
4. **Chaotic Non-Convergent Learning & ZD Extortion-vs.-Generosity (`Galla & Farmer 2013`, `Press & Dyson 2012`, `Stewart & Plotkin 2013`)**: Complicated multi-player learning games routinely fail to converge to Nash or ESS points (exhibiting deterministic chaos), and zero-determinant extortion strategies are evolutionarily unstable against generous rivals in larger populations.
5. **In-Sample Calibration vs. Out-of-Sample Anti-Tautology Caveat (`Samuelson 2002`, `Scheffer et al. 2009`)**: Mapping 21 `P9.03` cases onto Liebowitz–Margolis labels is strictly in-sample calibration, not blind predictive validation. Genuine falsification demands out-of-sample Brier-scored forecasts registered in `P9.06`.
6. **Two-Layer Accountability Separation & Anti-Pop-Science Restraint (`Sasaki et al. 2012`, `Sigmund et al. 2010`)**: Equilibrium mechanics characterize incentive gradients without extinguishing statutory, fiduciary, disclosure, or antitrust duties. All analysis remains strictly non-clinical academic economics with zero pop-neuroscience clichés or portfolio directives.

---

## 9. Bidirectional `2027–2035` Falsification Matrix & OpenAlex `40/40` Citation Triangulation

| Hypothesis | Bull / Escape Falsification (`2027–2035`) | Bear / Lock-In Confirmation (`2027–2035`) |
| :---: | :--- | :--- |
| `H1` | $\ge 3$ hyperscaler, data-flywheel, or dual-class regimes unwind voluntarily into 1st-degree commons without decree or distress | 3rd-degree lock-in persists across $\ge 5/6$ labeled cases through `2035` absent binding enforcement |
| `H2` | Regulatory-arbitrage exits drop `< 10%` or settle monotonically without recurring reversals by `2032` | $\ge 2$ major jurisdictions oscillate across pledges, crackdowns, and licensing workarounds (`2027–2035`) |
| `H3` | Voluntary non-binding RSP pledges block $\ge 4$ major labs from crossing self-declared thresholds through `2030` | $\ge 50\%$ of labs with pre-`2026` voluntary thresholds soften, waive, or redefine them (`2027–2031`) |
| `H4` | Permissive open weights lag closed APIs $\ge 36$ mo (`2027–2030`) OR Western closed margins stay `> 70%` above depreciation | Permissive open weights hold within `6–12` mo of closed coding/reasoning tiers with $\ge 50\%$ blended price compression |
| `H5` | Frontier CapEx/D&A, voting wedges, and off-BS leverage converge toward S&P 500 medians (`2027–2033`) | Top-5 CapEx/D&A remains $\ge 2.5\times$ or dual-class structures exceed `50%` of new frontier AI IPOs through `2033` |

**OpenAlex CC0 `40/40` Corpus Triangulation (`src-p905-*`)**: All `40` primary mathematical works (`1970-08-01` to `2019-11-26`) are live-cached and SHA-256 verified via direct zero-credit `/works/W...` endpoints (`0` URL collisions preserving global `dup_urls = 4` exact), totaling **`76,775` cumulative live citations** (mean **`1,919.4`**): `P1` Replicator/ESS (`15,981`), `P2` Price–Lande/Tournaments/Cascades (`35,198`), `P3` Eco-Evolutionary Punishment/Transitions (`14,285`), and `P4` Finite-`N`/Networks/ZD/Chaos/Pareto (`11,311`). Caught HTTP-`404` non-existent DOI trap `10.2307/1803469` (attempted for Rosen 1981 *AER*) is explicitly excluded and mechanically banned inside `evolutionary-replicator-theory.ts`. Top cited anchors: `Granovetter 1978` (`7,721`), `Scheffer et al. 2009` (`7,500`), `Schelling 1971` (`6,421`), `Lazear & Rosen 1981` (`6,083`), `Lande & Arnold 1983` (`6,002`), `Taylor & Jonker 1978` (`4,075`), `Watts 2002` (`3,154`), `Young 1993` (`2,748`), `Ohtsuki et al. 2006` (`2,513`), and `Kandori, Mailath & Rob 1993` (`2,370`).

---

## 10. Completed `P9.06` Forecast Suite & Convergence Wave 3 Mechanism Upgrade

1. **`P9.06` Pre-Registered Forecasts Complete (`power_equilibria_and_coordination`, `2027–2040+`)**: Completed in [preregistered-power-equilibria-forecasts.md](./preregistered-power-equilibria-forecasts.md) (`28` rows, View `#76`, `score-forecasts v4-ring3d`), anchoring Git-SHA-verified Brier-scored forecasts on `2.5×` CapEx/D&A persistence (`H5`), open-weight lag (`H4`), voluntary RSP softening (`H3`), treaty enforceability clearing `F*` (`H2`), and dual-class governance (`H1`/`H5`). See also [Ring 3D Master Index](./README.md) and [10/10 Loops & 21/21 Equilibria Catalog](./neuromodulatory-loops-and-equilibria-catalog.md).
2. **Phase 9 Convergence Wave 3 Mechanism Upgrade Complete**: Following `P9.05` (where `data/synthesis/mechanisms.yaml` remained byte-untouched for `0`-diff replay), **Phase 9 Convergence Wave 3** upgraded `mech-performative-niche-construction-power-ess` atomically from `structural_hypothesis` to **`empirically_observed`** (`4` linked blockers, `18` verified SHA-backed `src-p9*` citations, live `analyze:power-equilibria` threshold anchors, and `39`-digest `phase9-cards --offline` refresh).
