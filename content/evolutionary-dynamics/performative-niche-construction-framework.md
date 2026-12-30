# Performative Niche Construction, Active Inference & Intergenerational Policy Inheritance (Ring 3D — `P9.02`)

> **Monograph Program**: Paper IX (*Neurochemical Drives, Performative Niche Construction, and Evolutionary Power Equilibria*)  
> **Canonical Corpus**: `data/observations/sources.jsonl` (**`48`** live DOI-locked, SHA-256-verified OpenAlex CC0 works, `src-p902-*`, `1948-01-01` to `2023-07-03`, **`116,458` cumulative live citations**, mean **`2,426.2`** citations/work, `storage_mode: structured_digest_only`, `48/48` local grounded digests under `content/sources/digests/p902-*.md` emitted by Wave 2 `phase9-cards.ts`, `0` URL collisions preserving `dup_urls = 4`)  
> **Upstream & Live Ring 3D Views**: `v_neuromodulatory_loops` (View `#71`, `10` circuits) · `v_brain_subsystems` (View `#67`, `12` subsystems) · `mechanisms.yaml` (`mech-performative-niche-construction-power-ess` upgraded to **`empirically_observed`** in Convergence Wave 3 with `18` `src-p9*` IDs and `4` blockers) · `niche_construction_equilibria` (`21` rows populated via `P9.03`, `15/15` modern institutional cases org-linked post-Wave 1)  
> **Epistemic & Legal Scope**: Strictly peer-reviewed evolutionary biology, theoretical neuroscience, performative machine learning, cultural evolution, and institutional economics. Explicit mathematical destabilization bounds and six-pillar steelmanned counter-evidence prevent treating environment-shaping as either universally stabilizing or unconstrained physics. Structural explanation never substitutes for legal, regulatory, or fiduciary accountability, and armchair diagnostic labeling of named actors is strictly barred.

---

## 1. Executive Formalization & Core Adaptive-Network Law

**Core Adaptive-Network Law (`P9.02`)**: *An adaptive network — biological, cultural, corporate, or algorithmic — endowed with sufficient power to modify its external environment systematically reshapes that environment to reduce prediction error and confirm its learned policy distribution, reducing adaptation cost for subsequent cohorts while creating path-dependent lock-in when feedback stays contractive and endogenous instability when feedback exceeds critical sensitivity or lag thresholds.*

This formalization yields a **cross-ring paradox** logged in Paper XII Finding **`#96`** (`find-performative-niche-construction-stability-and-destabilization-bounds-2026`, `finding_kind: cross_ring_paradox`): the exact same recursive feedback operator (`strategy -> modified niche -> shifted payoff/data distribution -> updated strategy`) generates **two opposite dynamical phases**:

1. **Stabilizing Lock-In Phase (Contractive Niche Confirmation)**: When environmental shift sensitivity $\varepsilon$ stays below the loss curvature ratio $\gamma_{\text{sc}} / \beta$ and niche decay responds rapidly enough without overshoot, repeated retraining or intergenerational copying converges to a self-confirming **performatively stable fixed point** $\theta_{\text{PS}}$ (`Perdomo et al. 2020`, `Mendler-Dünner et al. 2020`). Incumbents lower their own surprise and raise entry/switching costs, turning institutional playbooks, standards, and compute-heavy architectures into minimum-energy defaults for later cohorts (`DiMaggio & Powell 1983`, `Pierson 2000`, `Henrich & Boyd 1998`).
2. **Destabilizing Phase (Oscillation, Reflexivity & Collapse)**: When $\varepsilon \ge \gamma_{\text{sc}} / \beta$, when state lags create slow ecological depletion (`Weitz et al. 2016`, `Tilman et al. 2020`, `Brown et al. 2022`), when multiple adaptive agents game the target simultaneously (`Narang et al. 2023`, `Lucas 1976`, `Campbell 1979`), when blind conformism outruns environmental change (`Whitehead & Richerson 2009`, `Parvinen 2005`, `Rankin & López-Sepulcre 2005`), or when recursive model-generated feedback strips fresh external signal (`Ensign et al. 2018`, `Taori & Hashimoto 2023`, `MacKenzie & Millo 2003`), the same loop **destabilizes** equilibria — producing persistent cycles, tail fragility, evolutionary suicide, or counter-performative collapse.

Crucially, `P9.02` strictly separates **positive dynamical characterization** (explaining why coupled adaptive systems stabilize or oscillate) from **normative exoneration** (assessing legal duty, antitrust conduct, safety disclosure, or fiduciary responsibility).

---

## 2. Cross-Tradition Structural Isomorphism & Coupled Dynamical System (`SPEC.md` §9.6)

Four independent literatures derived mathematically isomorphic versions of the same recursive agent–environment loop between `1948` and `2023`. Mapping all four onto `SPEC.md` §9.6's coupled eco-evolutionary / performative ODE system exposes their shared state variables and exact parameter divergences:

$$\dot{x}_i = x_i\bigl(u_i(\mathbf{x}, \mathcal{E}_t) - \bar{u}(\mathbf{x}, \mathcal{E}_t)\bigr), \qquad \dot{\mathcal{E}}_t = \gamma\bigl(\mathcal{E}^*(\mathbf{x}) - \mathcal{E}_t\bigr)$$

Here $\mathbf{x} \in \Delta^{k-1}$ denotes the population frequency vector (or deployed policy mixture) across strategies $i \in \{1,\dots,k\}$; $\mathcal{E}_t$ denotes the stateful physical, informational, legal, or market niche at time $t$; $u_i(\mathbf{x}, \mathcal{E}_t)$ is strategy $i$'s realized payoff under the current niche; $\bar{u}(\mathbf{x}, \mathcal{E}_t) = \sum_j x_j u_j(\mathbf{x}, \mathcal{E}_t)$ is population mean payoff; $\mathcal{E}^*(\mathbf{x})$ is the target niche induced by collective strategy deployment $\mathbf{x}$; and $\gamma > 0$ is the environmental relaxation rate (reciprocal niche-update timescale; slow institutional/ecological lag corresponds to $\gamma \ll 1$, fast digital repricing to $\gamma \gg 1$).

In discrete-time machine learning (`Perdomo et al. 2020`, `Brown et al. 2022`), the same coupled recursion maps to a distribution map $\mathcal{D}(\theta)$ (or stateful transition $\mathcal{D}_t = (1-\gamma_d)\mathcal{D}_{t-1} + \gamma_d \mathcal{E}^*(\theta_t)$), where the learner selects $\theta_{t+1} = \arg\min_\theta \mathbb{E}_{z \sim \mathcal{D}_t}[\ell(z;\theta)]$.

| Literature Tradition | Representative `src-p902-*` Anchors | Policy / Strategy ($\mathbf{x}$ or $\theta$) | Modified Niche ($\mathcal{E}_t$ or $\mathcal{D}(\theta)$) | Feedback Operator ($\mathcal{E}^*(\mathbf{x})$) | Update Objective / Law | Distinct Destabilization Mode |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Evolutionary Niche Construction (NCT)** | `Odling-Smee 1996`, `Laland 1999/2000/2016`, `Odling-Smee 2013` | Genotype / phenotype / behavioral repertoire | Modified abiotic, biotic, or cultural selective regime $R_t$ | Ecological engineering ($dR/dt$ driven by population activity) | Differential survival + ecological inheritance across generations | Delayed resource depletion, evolutionary lag, evolutionary suicide (`Parvinen 2005`, `Rankin 2005`) |
| **Active Inference & Variational Free Energy** | `Friston 2010/2015/2017`, `Constant 2018`, `Bruineberg 2018`, `Da Costa 2020` | Internal generative model $q(s)$ & action policy $\pi$ | External sensory states $\psi$ & stigmergic cues | Action minimizing expected free energy $G(\pi)$ by reshaping $\psi$ | Dual minimization: update beliefs *or* act on world to match priors | Over-narrow priors, epistemic-value collapse, non-stationary boundary violations (`Biehl 2021`, `Aguilera 2022`) |
| **Performative Prediction & Power** | `Perdomo 2020`, `Mendler-Dünner 2020`, `Miller 2021`, `Brown 2022`, `Hardt 2022`, `Narang 2023` | Deployed predictor / recommender / pricing model $\theta$ | Decision-dependent data distribution $\mathcal{D}(\theta)$ | Strategic user response + platform steering (`Hardt 2022` power) | Repeated Risk Minimization (RRM) vs. Performative Optimum $\theta_{\text{PO}}$ | Contraction failure ($\varepsilon \ge \gamma_{\text{sc}}/\beta$), stateful cycling, multiplayer divergence |
| **Cultural Evolution & Intergenerational Imitation** | `Rogers 1988`, `Boyd & Richerson 1995`, `Henrich & Boyd 1998`, `Henrich & Gil-White 2001`, `Laland 2004`, `Rendell 2010`, `Kendal 2018` | Culturally inherited heuristic / institutional playbook | Pre-structured norms, incentives, tools, and prestige cues | Conformist & prestige-biased social transmission | Minimize individual exploration cost via social learning (`Rendell 2010`) | Rogers' paradox, stale-norm overshoot, population collapse under environmental drift (`Whitehead & Richerson 2009`) |
| **Eco-Evolutionary Games & Institutional Lock-In** | `Weitz 2016`, `Tilman 2020`, `DiMaggio & Powell 1983`, `Pierson 2000`, `MacKenzie & Millo 2003` | Firm strategy mix (defection vs. cooperation; CapEx arms race) | Resource stock, credit/equity pricing, regulatory rules | Payoff-matrix drift $A(\mathcal{E}_t)$ + coercive/mimetic isomorphism | Coupled replicator + environmental feedback ODE | Hopf-bifurcation oscillating commons, Goodhart/Lucas gaming, 1987 counter-performative crash |

### Exact Distinction: Performative Stability ($\theta_{\text{PS}}$) vs. Performative Optimality ($\theta_{\text{PO}}$)

A foundational theorem from **Perdomo et al. (`2020`, `src-p902-perdomo-2020`)** and **Miller, Perdomo, & Zrnic (`2021`, `src-p902-miller-2021`)** separates two equilibria that commentators routinely conflate:

- **Performatively Stable Point ($\theta_{\text{PS}}$)**: Fixed point of *myopic retraining* where a model achieves minimum loss on the distribution it *already* induced: $\theta_{\text{PS}} = \arg\min_\theta \mathbb{E}_{z \sim \mathcal{D}(\theta_{\text{PS}})}[\ell(z;\theta)]$. Crucially, $\theta_{\text{PS}}$ is **self-confirming** — naive retraining stops moving there — *even when global social welfare or true risk is materially worse than alternative policies*.
- **Performatively Optimal Point ($\theta_{\text{PO}}$)**: Global optimum accounting explicitly for the induced distribution shift: $\theta_{\text{PO}} = \arg\min_\theta \mathbb{E}_{z \sim \mathcal{D}(\theta)}[\ell(z;\theta)]$. **Miller et al. (`2021`)** show $\theta_{\text{PS}}$ and $\theta_{\text{PO}}$ coincide only in trivial low-sensitivity settings; generally $\theta_{\text{PS}} \neq \theta_{\text{PO}}$.
- **Performative Power (`Hardt, Jagadeesan, & Mendler-Dünner 2022`, `src-p902-hardt-2022-power`)**: Formalizes the market/platform capacity to steer population distributions as the supremum change in participant responses attainable across feasible deployments (`W7133193486`, canonical NeurIPS Curran Associates DOI `10.52202/068431-1669`; preprint alias `arXiv:2203.17232`). Unlike textbook price-taking assumptions, high performative power lets incumbents reshape the objective landscape itself to match deployed infrastructure and capital commitments.

This maps directly onto AI ecosystems: a dominant platform, training benchmark, or capital market optimized around incumbent compute concentration can sit cleanly at a self-confirming **$\theta_{\text{PS}}$** (every actor's myopic retraining confirms current capex/scaling playbooks) while remaining far from a welfare- or TFP-maximizing **$\theta_{\text{PO}}$**.

---

## 3. Upstream Couplings From `P8.03` & `P9.01` (Live SQLite Anchors)

`P9.02` sits directly atop two completed canonical foundations in SQLite — cross-referenced strictly in prose here without duplicating previously ingested sources or bleeding non-`src-p902-*` IDs into Finding `#96`:

### 3.1 Timescale Separation From `P8.03` (`v_brain_subsystems`, `12` Subsystems)

Per [genomic-bottleneck-and-neuronal-recycling.md](../cognition/genomic-bottleneck-and-neuronal-recycling.md) and live SQLite View `#67` (`v_brain_subsystems`, `12` circuits spanning `5.02` orders of magnitude):

- **Ancient Genomic Scaffolds (`8/12` circuits, `55M–520M yr`)**: `3` `ancient_vertebrate_500myr` (`520M`, `480M`, `450M yr`, `3/3` `human_dominant`), `3` `mammalian_200myr` (`210M`, `200M`, `200M yr`, `2` `human_dominant` / `1` `mixed_transitional`), and `2` `primate_60myr` (`60M`, `55M yr`, `1` `mixed_transitional` / `1` `human_dominant`). Because DNA (`763.8 MB` raw T2T-CHM13 / `25.2–81.7 MB` Zoonomia constrained) encodes compressed developmental priors rather than explicit synaptic weights, biological adaptation operates across thousands to millions of generations.
- **Gene–Culture Coevolution (`2/12`, `200k–300k yr`) & Cultural Recycling (`2/12`, `5.0k–5.3k yr`)**: Both `sub-written-text-vwfa-reading` (`5,300 yr`) and `sub-symbolic-formal-math-reasoning` (`5,000 yr`) are `silicon_dominant`, demonstrating that **symbolic, legal, and corporate niches evolve $10^2\times\text{–}10^5\times$ faster than genomic wiring**. In the coupled ODE above, niche-inheritance dynamics ($\gamma$ and cultural transmission) operate *inside* fixed ancient primate neurocircuitry — echoing prose cross-references `src-p803-laland-2010`, `src-p803-richerson-2010`, `src-p803-boyd-2011`, and `src-p805-friston-2010`.

### 3.2 Biological Micro-Foundations From `P9.01` (`v_neuromodulatory_loops`, `10` Circuits)

Per [conserved-neuromodulatory-drive-loops.md](./conserved-neuromodulatory-drive-loops.md) and live SQLite View `#71` (`v_neuromodulatory_loops`, `10` circuits across `7/7` classes and `4/4` conservation tiers, `60` circuit-source edges, `0` unreferenced), five conserved biological circuits parameterize why agents build and cling to performative niches:

| Live `v_neuromodulatory_loops` ID | Class | Tier | `src-p901-*` | Role in `P9.02` Performative Niche Construction |
| :--- | :--- | :--- | :---: | :--- |
| `loop-dopamine-mesolimbic-rpe-seeking` | `dopamine_rpe_seeking` | `pan_bilaterian` | `7` | Energizes foraging and exploration toward uncaptured variance/surprises, preventing stasis at fixed sufficiency plateaus |
| `loop-dopamine-nigrostriatal-habit-control` | `dopamine_rpe_seeking` | `vertebrate_conserved` | `6` | Caches repeated winning routines into low-energy model-free habits (prose cross-ref `src-p901-daw-2005`), creating individual micro-level inertia matching intergenerational copying |
| `loop-hpa-cortisol-uncertainty-control` | `hpa_cortisol_stress_control` | `vertebrate_conserved` | `8` | Mobilizes defensive control-seeking under uncontrollable social-evaluative threat (prose cross-ref `src-p901-peters-2017`), biasing incumbents toward owning compute/IP buffers as surprise-reduction insurance |
| `loop-pfc-cognitive-control-metacontrol` | `prefrontal_executive_override` | `primate_expanded` | `6` | Cost-rations model-based override of cached habits (EVC) and degrades rapidly under acute threat stress, narrowing willingness to abandon familiar niche strategies |
| `loop-pfc-vmpfc-norm-prosocial-valuation` | `prefrontal_executive_override` | `primate_expanded` | `5` | Couples cooperative norm compliance to credible third-party monitoring and sanctions, defining the institutional boundary required to move from $\theta_{\text{PS}}$ toward $\theta_{\text{PO}}$ |

*(Note: Ring 3B historical path-dependence anchors `src-p606-oa-arthur-1989-increasing-returns` and `src-p606-oa-david-1985-qwerty-aer` are likewise cross-referenced strictly in prose, complementing `src-p902-liebowitz-margolis-1995`, `src-p902-pierson-2000`, and `src-p902-page-2006` without duplication.)*

---

## 4. Minimum-Energy Intergenerational Policy Inheritance

Why do new cohorts entering an incumbent-shaped niche adopt existing strategies *without* re-solving the environment from first principles? Across cultural evolution, comparative animal behavior, and organizational sociology, **imitation acts as a thermodynamic and statistical energy saver**:

1. **Social Learning Beats Trial-and-Error (`Laland 2004`, `Rendell et al. 2010`, `Kendal et al. 2018`)**: In the `Science` Social Learning Strategies Tournament (`Rendell et al. 2010`, `969` live cites), strategies relying heavily on copying established payoffs strongly outperformed pure individual learners because social filtering pre-prunes lethal or low-payoff exploration branches (`Laland 2004`, `1,839` cites; `Kendal et al. 2018`, `760` cites).
2. **Conformist & Prestige Biases (`Henrich & Boyd 1998`, `Henrich & Gil-White 2001`, `Boyd & Richerson 1995`)**: When individual evaluation is noisy and environments remain moderately autocorrelated, slightly disproportionate adoption of majority strategies (**conformist transmission**, `Henrich & Boyd 1998`, `1,384` cites) and deference to successful models (**prestige bias**, `Henrich & Gil-White 2001`, `3,046` cites) minimize expected error per unit of learning cost — stabilizing cumulative culture (`Boyd & Richerson 1995`, `489` cites).
3. **Institutional Isomorphism & Political Path Dependence (`DiMaggio & Powell 1983`, `Pierson 2000`)**: At the organizational and capital-market scale, **`DiMaggio & Powell (1983)`** (`63,398` cites — `54.4%` of this corpus's citation mass, `8,343.5/yr`) document how **coercive** (regulation/credit covenants), **mimetic** (copying perceived leaders under ambiguity), and **normative** (shared professional training) pressures produce homogeneous organizational playbooks even when efficiency gains plateau. **`Pierson (2000)`** (`12,305` cites, `1,250.0/yr`) adds four political amplifiers: high fixed setup costs, learning effects, coordination externalities, and adaptive expectations — locking institutional rules into self-reinforcing trajectories.
4. **Adaptive-Free-Energy Framing (`Constant et al. 2018`, `Bruineberg et al. 2018`, `Da Costa et al. 2020`)**: Viewed variationally (`Friston et al. 2010, 2015, 2017`), offloading policy search onto structured external niches (**cognitive stigmergy**) lets successive generations maintain low variational free energy without paying the full metabolic or sample-complexity bill of fresh exploration.

Together, **prestige-biased imitation** + **dorsal-striatal habit caching** + **mimetic isomorphism** close the intergenerational loop: incumbent winners shape funding metrics, benchmarks, hiring credentials, and cloud abstractions; entering talent and capital minimize exploration/career risk by imitating the incumbents' winning strategy — reinforcing the niche that validated it.

---

## 5. Five Mathematical & Empirical Destabilization Regimes

Crucially, the `ROADMAP.md` gate for `P9.02` asks **when environment-shaping destabilizes rather than stabilizes equilibria**. Below are five distinct, peer-reviewed mathematical and empirical mechanisms through which recursive niche construction produces divergence, oscillation, fragility, or collapse:

### Regime 1 — Performative Over-Sensitivity ($\varepsilon \ge \gamma_{\text{sc}} / \beta$): RRM Contraction Failure

In **Perdomo et al. (`2020`, `src-p902-perdomo-2020`)**, assume the risk objective is $\gamma_{\text{sc}}$-strongly convex in model parameters $\theta$, $\beta$-smooth in data $z$, and the distribution map $\mathcal{D}(\theta)$ is $\varepsilon$-sensitive in Wasserstein-1 distance ($W_1(\mathcal{D}(\theta), \mathcal{D}(\theta')) \le \varepsilon \|\theta - \theta'\|_2$). Repeated Risk Minimization (RRM) is a Banach contraction guaranteed to converge linearly to a unique performatively stable point $\theta_{\text{PS}}$ **only when**:

$$\varepsilon < \frac{\gamma_{\text{sc}}}{\beta}$$

- **Destabilization Condition**: Once performative power exceeds the critical threshold $\varepsilon \ge \gamma_{\text{sc}} / \beta$ (high elasticity of user/market behavior to deployed predictions or weak curvature/regularization), the operator spectral radius can exceed `1`. Myopic retraining (`RRM` or stochastic `RGD` in `Mendler-Dünner et al. 2020`) **diverges, oscillates between incompatible attractors, or chases moving targets** rather than settling. Even when it converges, **Miller et al. (`2021`)** show myopic updates systematically diverge from $\theta_{\text{PO}}$ whenever performative shift slopes oppose static loss gradients.

### Regime 2 — Stateful Lag & Hopf-Bifurcation Oscillating Tragedy of the Commons

Static performative maps assume $\mathcal{D}(\theta)$ jumps instantaneously ($\gamma \to \infty$). Real physical, ecological, and capital-stock niches carry **memory and lag** (`Brown, Hod, & Kalemaj 2022`, `src-p902-brown-2022`; `Laland et al. 1999`, `src-p902-laland-1999`). Coupling replicator dynamics directly to a slowly adjusting environmental state $n \in [0, 1]$ (**Weitz et al. 2016**, `src-p902-weitz-2016`, `445` cites; **Tilman, Plotkin, & Akçay 2020**, `src-p902-tilman-2020`, `422` cites):

$$\epsilon_w \dot{x} = x(1-x)\bigl[u_C(n) - u_D(n)\bigr], \qquad \dot{n} = n(1-n)\bigl[\theta_w x - (1-x)\bigr]$$

- **Destabilization Condition**: When resource restoration/depletion responds on a different timescale than strategy switching and payoffs reverse across depleted vs. abundant niches (defectors win in abundance; cooperators are required to restore depletion), the system undergoes a **heteroclinic cycle or Hopf bifurcation** producing an **oscillating tragedy of the commons** — boom–bust swings between aggressive extraction, niche depletion, forced stabilization/regulation, recovery, and renewed extraction. For AI infrastructure, `3–6 yr` GPU depreciation and `3–7 yr` grid interconnection queues naturally supply slow stateful lag against fast quarterly capital reallocation.

### Regime 3 — Multiplayer & Adversarial Reflexivity (Narang, Hardt, Lucas, Campbell)

Single-agent stability vanishes when multiple adaptive optimizers simultaneously reshape the shared environment:

- **Multiplayer Performative Games (`Narang et al. 2023`, `src-p902-narang-2023`)**: Even when each player faces individually well-behaved losses, coupled cross-player distribution shifts ($\varepsilon_{ij}$) tighten the global Jacobian contraction condition; violating joint monotonicity destroys Nash convergence.
- **Strategic Classification (`Hardt et al. 2016`, `src-p902-hardt-2016`, `632` cites)**: Agents adapt costly observable features to game deployed scoring rules, degrading predictor accuracy and creating arms-race expenditure without commensurate true underlying quality gains.
- **Self-Fulfilling & Self-Defeating Expectations (`Merton 1948`, `3,638` cites; `Lucas 1976`, `7,976` cites; `Campbell 1979`, `1,445` cites)**: Merton formalized how collective belief alters realized outcomes (e.g., bank runs). **Lucas (`1976`)** proved reduced-form structural parameters shift whenever policy regimes change — breaking naive extrapolation — and **Campbell (`1979`)** showed that turning any quantitative social indicator into a high-stakes target corrupts the very feedback process it purports to measure (directly mirroring benchmark saturation and `Δ_hype` gaming in Ring 1A/4).

### Regime 4 — Conformist Cultural Overshoot & Evolutionary Suicide

Even absent adversarial gaming, **minimum-energy intergenerational copying destroys populations when environmental change accelerates**:

- **Rogers' Paradox Baseline (`Rogers 1988`, `src-p902-rogers-1988`, `729` cites)**: Unconditional social learners free-ride on costly individual learners until the fraction of copiers rises just high enough to depress mean population fitness back to the pure-asocial equilibrium — demonstrating that imitation saves *individual* effort without automatically raising *collective* steady-state fitness.
- **Population Collapse Under Variable Regimes (`Whitehead & Richerson 2009`, `src-p902-whitehead-richerson-2009`, `129` cites)**: In realistically fluctuating environments, evolved **conformist** social learning locks cohorts into obsolete strategies right across regime shifts — elevating extinction risk relative to flexible learners.
- **Evolutionary Suicide (`Parvinen 2005`, `165` cites; `Rankin & López-Sepulcre 2005`, `144` cites)**: Trait evolution driven strictly by individual relative-payoff advantage (*adaptive dynamics*) can drive a population monotonically across its own **viability boundary** into extinction — a biological exact analog of *Moloch / multipolar race traps* where individual firms maximize relative survival share while collectively eroding trust, shared training corpora, or financial stability.

### Regime 5 — Recursive Synthetic Bias/Collapse & Counter-Performative Tail-Break

When an adaptive system feeds on *its own historical outputs* without uncorrupted external grounding:

- **Runaway Feedback Loops (`Ensign et al. 2018`, `src-p902-ensign-2018`, `258` cites)**: In predictive policing simulations, deploying predictions strictly to allocate observation effort creates a censoring loop that confirms the initial spatial prior regardless of true underlying event rates — decoupling learned beliefs from ground truth.
- **Data Feedback Bias Amplification (`Taori & Hashimoto 2023`, `src-p902-taori-hashimoto-2023`, `93` cites)**: Formalizes how even small model miscalibration compounds monotonically across deployment–retraining rounds, shrinking minority-mode support and amplifying systematic bias. (Prose cross-reference to Ring 1B: `src-arxiv-2305-17493` *Shumailov et al. 2024* proves tail collapse under pure *replacement*, bounded sharply by `src-arxiv-2404-01413` *Gerstgrasser et al. 2024* under *accumulation*; see §6 Pillar 5.)
- **Counter-Performative Market Tail-Break (`MacKenzie & Millo 2003`, `src-p902-mackenzie-millo-2003`, `1,993` cites)**: Empirically documents *both* directions on the Chicago Board Options Exchange (CBOE): option pricing initially converged toward Black–Scholes–Merton (*Barnesian performativity*), yet **during the October 1987 market crash**, synchronized dynamic portfolio-insurance hedging amplified the very tail crash the model's Gaussian assumptions denied — triggering post-1987 volatility-skew divergence (*counter-performativity*).

---

## 6. Six-Pillar Steelmanned Counter-Evidence & Boundary Conditions

Following `AGENTS.md` §4's scientific falsification standard, six peer-reviewed critiques strictly bound overclaiming in Paper IX:

1. **Pillar 1 — Extended-Phenotype Redundancy Critique of Niche Construction (`Dawkins 2004`, `Scott-Phillips et al. 2014`)**:
   **Dawkins (`2004`, `288` cites)** and **Scott-Phillips et al. (`2014`, `322` cites)** steelman the core evolutionary objection: calling every organism-induced environmental change "niche construction" risks blurring proximate ecological engineering with ultimate Darwinian selection (*extended phenotypes* already encompass beaver dams and parasite manipulation). **Scope Rule for Paper IX**: Invoke niche construction strictly when *measurable cross-generational or multi-round feedback alters the payoff matrix $u_i(\mathbf{x}, \mathcal{E}_t)$ or data distribution $\mathcal{D}(\theta)$ in ways static-environment models cannot reproduce*.
2. **Pillar 2 — Free Energy Principle "Dark Room" & Mathematical Sparse-Coupling Limits (`Sun & Firestone 2020`, `Biehl et al. 2021`, `Aguilera et al. 2022`)**:
   **Sun & Firestone (`2020`, `112` cites)** challenge naive surprise-minimization explanations that struggle to explain curiosity, novelty-seeking, and variable-schedule exploration without ad hoc prior assumptions (highlighting why `P9.01`'s explicit dopamine RPE/SEEKING and LC-NE exploratory reset remain necessary). More sharply, **Biehl, Pollock, & Kanai (`2021`, `103` cites)** identify technical gaps in Friston's Markov-blanket derivation of internal-state parameterization, and **Aguilera, Millidge, Tschantz, & Buckley (`2022`, `98` cites)** prove the strong sparse-coupling conditions required for the FEP's sensorimotor-loop physics often **fail to hold** in generic non-equilibrium systems. **Scope Rule for Paper IX**: Use Active Inference strictly as a **bounded formal decision-theory analogy and heuristic** for surprise-reducing action — *never* as an unrestricted universal physical law of corporate boards, asset prices, or nation-states.
3. **Pillar 3 — Arbitrage & Third-Degree Path-Dependence Skepticism (`Liebowitz & Margolis 1995`, `Page 2006`)**:
   **Liebowitz & Margolis (`1995`, `1,378` cites)** dismantle sloppy claims of ubiquitous inferior lock-in by separating *first-degree* (benign, optimal), *second-degree* (ex-post regrettable due to unforeseeable information, not remediable ex-ante), and *third-degree* (genuinely remediable inefficiency persisting despite known better alternatives) path dependence — arguing profitable arbitrage erodes most alleged third-degree traps once switching benefits exceed transition costs. **Page (`2006`, `1,020` cites)** distinguishes *phat* (order-independent) vs. true *path* dependence. **Scope Rule for Paper IX**: Do not classify concentrated equilibria (`P9.03`) as inefficient third-degree lock-in without explicitly auditing switching costs, coordination externalities, and counter-entry economics (e.g., open-weight inference competition).
4. **Pillar 4 — Rogers' Paradox & Critical-Social-Learning / Certainty Bounds (`Rogers 1988`, `Enquist et al. 2007`, `Muthukrishna et al. 2016`, `Mesoudi & Thornton 2018`)**:
   Imitation is neither uniformly adaptive nor uniformly blind. **Enquist, Eriksson, & Ghirlanda (`2007`, `286` cites)** resolve Rogers' Paradox via **critical social learning** (copy first, then test and selectively override when reality contradicts the inherited heuristic). **Muthukrishna, Morgan, & Henrich (`2016`, `246` cites)** show humans modulate conformity strongly by task difficulty, consensus size, and uncertainty — switching back to independent evaluation when evidence is clear. **Mesoudi & Thornton (`2018`, `516` cites)** narrow "cumulative cultural evolution" strictly to repeated improvement criteria that transcend bare persistence.
5. **Pillar 5 — Accumulation vs. Replacement Bounds on Model Collapse & Counter-Performativity (`MacKenzie & Millo 2003`; prose cross-ref `src-arxiv-2404-01413`)**:
   Recursive self-confirmation does *not* doom every feedback loop to terminal collapse. Prose cross-reference to Ring 1B `src-arxiv-2404-01413` (*Gerstgrasser et al. 2024*) demonstrates that **accumulating** synthetic data alongside intact real human data prevents the divergence predicted by *replacement-only* models (`src-arxiv-2305-17493`, *Shumailov et al. 2024*). Likewise, `MacKenzie & Millo (2003)` prove performative models can be broken abruptly by exogenous tail shocks rather than locking markets in permanently.
6. **Pillar 6 — Structural Explanation != Legal/Fiduciary Exoneration & Anti-Pop-Science Restraint**:
   Showing that environment-shaping, habit caching, and mimetic isomorphism emerge predictably inside coupled dynamical systems **does not eliminate individual agency, corporate governance duty, antitrust liability, or regulatory responsibility**. Nor does this framework assign armchair psychiatric diagnostic labels to named founders, executives, or regulators, or invoke reductive neuro-myth slogans — enforced mechanically by Validator Pass `4bm`.

---

## 7. Bidirectional Falsification Matrix

Every claim of recursive niche lock-in versus frictionless self-correcting markets requires symmetric, empirical falsification thresholds (`AGENTS.md` §4):

| Claim Under Test | Threshold That **Falsifies** Strong Performative Lock-In | Threshold That **Falsifies** Frictionless Zero-Lock-In Arbitrage |
| :--- | :--- | :--- |
| **Stability vs. Destabilization (`RRM` / Lag)** | High-power platforms, AI capital markets, and benchmark-driven labs show rapid convergence to welfare-optimal **$\theta_{\text{PO}}$** with zero measurable overshoot, strategic gaming, or post-regime-shift oscillation across `2026–2035`. | Empirical series confirm persistent $\theta_{\text{PS}} \neq \theta_{\text{PO}}$ gaps, cyclical CapEx/utilization Hopf-like overshoots, or post-deployment bias/gaming drift exceeding **$\ge 10\text{ pp}$** despite static training accuracy. |
| **Third-Degree Path Dependence (`Liebowitz & Margolis 1995`)** | Lower-cost, equivalent-quality challengers (e.g., open-weight ecosystems or rival silicon stacks) displace incumbents rapidly (**`>= 30%` market-share shift in `< 24 mo`**) once unit-economics parity arrives, leaving zero durable coordination moat. | Challengers maintaining **`>= 2×` unit-cost advantage** and parity capability for **`>= 36 mo`** still fail to surpass **`15%`** enterprise deployment share due strictly to switching costs, institutional isomorphism, and ecosystem lock-in. |
| **Intergenerational Cultural Inertia** | Entering cohorts (`new labs`, `new engineers`, `new regulators`) routinely bypass incumbent heuristics via critical social learning (`Enquist 2007`), discarding underperforming scaling playbooks within **`1` annual budget cycle**. | Organizations sustain failing or declining-ROI inherited playbooks across **`>= 3` consecutive budget/model cycles** solely through prestige/mimetic isomorphism despite publicly documented negative RCTs or margin compression. |
| **Recursive Signal Decay (Model / Indicator Collapse)** | Real-world deployment loops combining intact archival human data + independent verification (`accumulation`) preserve tail fidelity with **`< 1%` accuracy/diversity degradation** over `>= 5` retraining generations. | Even with fresh verified accumulation, strategic censoring or synthetic feedback (`Ensign 2018`, `Taori 2023`) degrades minority-mode recall or indicator validity by **`>= 10%`** across `>= 3` deployment rounds. |

---

## 8. OpenAlex `48/48` Citation Triangulation Summary (Live SQLite Ground Truth)

All **`48` `src-p902-*` primaries** were fetched live from direct zero-credit OpenAlex Work JSON endpoints (`https://api.openalex.org/works/W...`, `x-ratelimit-cost-usd: 0`, `CC0-1.0`, `storage_mode: structured_digest_only`, `48/48` local grounded digests under `content/sources/digests/p902-*.md` emitted by Wave 2 `phase9-cards.ts`):

- **Aggregate Live SQLite Snapshot**: `n = 48` works · **`48/48` SHA-256 verified** · Date range **`1948-01-01` to `2023-07-03`** (`75.5` yr span; historical `>= 1900-01-01` floor) · Cumulative citations: **`116,458`** · Mean citations: **`2,426.2`** · **`0` URL collisions** (global `dup_urls = 4` unchanged).
- **Thematic Pillar Counts**: P1 Evolutionary Niche Construction & Critics (**`9`**) · P2 Active Inference & Critics (**`9`**) · P3 Performative Prediction & Power (**`9`**) · P4 Intergenerational Cultural Imitation (**`11`**) · P5 Reflexivity, Lock-In & Eco-Evo Dynamics (**`10`**).
- **Three Wrong-Paper DOI Traps Caught & Excluded** (verified absent in unit test `evolutionary-niche-framework.test.ts`):
  - `10.48550/arxiv.2011.01885` (unrelated nuclear-physics paper) → locked to verified **`10.48550/arxiv.2011.03885`** (`W3099382994`, *Brown, Hod, & Kalemaj 2022*).
  - `10.1016/j.jtbi.2008.11.022` (unrelated cardiac-pumping paper) → locked to verified **`10.1016/j.evolhumbehav.2009.02.003`** (`W2049805009`, *Whitehead & Richerson 2009*).
  - `10.1093/oxfordjournals.jleo.a036865` (wrong JLEO article) → locked to verified **`10.1093/oxfordjournals.jleo.a036867`** (`W3124694287`, *Liebowitz & Margolis 1995*).
- **Canonical OpenAlex Proceedings Redirect**: Querying `10.48550/arxiv.2203.17232` resolves to **`W7133193486`** (*Hardt, Jagadeesan, & Mendler-Dünner 2022*, *Performative Power*), whose canonical OpenAlex DOI is NeurIPS Curran Associates **`10.52202/068431-1669`** (`2022-01-01`, `74` live cites, velocity `21/yr`). Adapter `#65` locks `10.52202/068431-1669` directly.

### Top-10 Most-Cited Works in `P9.02` (Live SQLite Snapshot)

| Rank | `source_id` | Published | Live Cites | Velocity (`/yr`) | `sha12` | Live OpenAlex Title |
| :---: | :--- | :---: | :---: | :---: | :---: | :--- |
| 1 | `src-p902-dimaggio-powell-1983` | `1983-04-01` | `63,398` | `8,343.5` | `4ec580e709a3` | The Iron Cage Revisited: Institutional Isomorphism and Collective Rationality in Organizational Fields |
| 2 | `src-p902-pierson-2000` | `2000-06-01` | `12,305` | `1,250` | `020429d7a454` | Increasing Returns, Path Dependence, and the Study of Politics |
| 3 | `src-p902-lucas-1976` | `1976-01-01` | `7,976` | `462.5` | `80feb8cf77e4` | Econometric policy evaluation: A critique |
| 4 | `src-p902-merton-1948` | `1948-01-01` | `3,638` | `323.5` | `320e6fbd949e` | The Self-Fulfilling Prophecy |
| 5 | `src-p902-henrich-gil-white-2001` | `2001-05-01` | `3,046` | `260.5` | `08399b8abbe0` | The evolution of prestige: freely conferred deference as a mechanism for enhancing the benefits of cultural transmission |
| 6 | `src-p902-mackenzie-millo-2003` | `2003-07-01` | `1,993` | `108.5` | `2b26d233d7f8` | Constructing a Market, Performing Theory: The Historical Sociology of a Financial Derivatives Exchange |
| 7 | `src-p902-laland-2004` | `2004-02-01` | `1,839` | `121.5` | `3261b2bbcba1` | Social learning strategies |
| 8 | `src-p902-friston-2017` | `2016-11-21` | `1,778` | `419.5` | `c24ac83d2ee8` | Active Inference: A Process Theory |
| 9 | `src-p902-campbell-1979` | `1979-01-01` | `1,445` | `364` | `800b57e8f1b0` | Assessing the impact of planned social change |
| 10 | `src-p902-henrich-boyd-1998` | `1998-07-01` | `1,384` | `59` | `d8fc77aa3f28` | The Evolution of Conformist Transmission and the Emergence of Between-Group Differences |

*(Remaining `38` works span `39–1,378` live citations: `liebowitz-margolis-1995` `1,378`; `laland-2000` `1,310`; `friston-2015` `1,024`; `page-2006` `1,020`; `friston-2010-action` `1,018`; `rendell-2010` `969`; `laland-2016` `843`; `odling-smee-1996` `767`; `kendal-2018` `760`; `rogers-1988` `729`; `laland-1999` `683`; `hardt-2016` `632`; `odling-smee-2013` `575`; `mesoudi-thornton-2018` `516`; `boyd-richerson-1995` `489`; `da-costa-2020` `453`; `weitz-2016` `445`; `tilman-2020` `422`; `perdomo-2020` `390`; `scott-phillips-2014` `322`; `dawkins-2004` `288`; `enquist-2007` `286`; `ensign-2018` `258`; `constant-2018` `250`; `muthukrishna-2016` `246`; `mendler-dunner-2020` `201`; `miller-2021` `176`; `parvinen-2005` `165`; `rankin-2005` `144`; `whitehead-richerson-2009` `129`; `bruineberg-2018` `126`; `brown-2022` `123`; `sun-firestone-2020` `112`; `biehl-2021` `103`; `aguilera-2022` `98`; `taori-hashimoto-2023` `93`; `hardt-2022-power` `74`; `narang-2023` `39`. Note live OpenAlex title refinements captured cleanly from API: `src-p902-rankin-2005` = "Can adaptation lead to extinction?" (`Oikos`), `src-p902-muthukrishna-2016` = "The when and who of social learning and conformist transmission", `src-p902-page-2006` = "Essay: Path Dependence".)*

---

## 9. Completed Downstream Phase 9 Suite (`P9.03` – `P9.06` & Waves `1–3`)

At `P9.02` completion, `niche-construction-equilibria.jsonl` and `mech-performative-niche-construction-power-ess` were held as staging boundaries; all four downstream Ring 3D steps and Convergence Waves `1–3` are now complete *(see [Ring 3D Master Index](./README.md) and [10/10 Loops & 21/21 Equilibria Catalog](./neuromodulatory-loops-and-equilibria-catalog.md))*:

| Completed Step | Delivered Monograph / Artifact | `P9.02` Contract Fulfilled |
| :---: | :--- | :--- |
| **`P9.03`** | [power-ess-vs-cooperative-equilibria.md](./power-ess-vs-cooperative-equilibria.md) (`21` rows, `7/7/7`, `15/15` inst. org-linked) | Tagged every case with Liebowitz–Margolis lock-in degree (`1st`/`2nd`/`3rd`/counter-lock-in), update timescale $\gamma$, imitation channel, and dynamical stability ($\theta_{\text{PS}}$ vs. oscillatory/contested). |
| **`P9.04`** | [structural-non-moralism-frontier-ai-capital.md](./structural-non-moralism-frontier-ai-capital.md) (`48/48` `src-p904-*` works) | Enforced Pillar 6 separation across Ring 2 (`P4.14`/`P4.17`/`P4.21`) × Ring 3B (`P6.05`/`P6.06`) × `P9.03` without weakening legal, fiduciary, or antitrust duty. |
| **`P9.05`** | [replicator-dynamics-and-niche-lock-in.md](./replicator-dynamics-and-niche-lock-in.md) (`bun run analyze:power-equilibria [--json]`, View `#73`) | Implemented closed-form coupled replicator + stateful-niche solver + RK4 parity (`<= 1.79e-9`); Convergence Wave 3 upgrades `mech-performative-niche-construction-power-ess` to `empirically_observed` (`18` `src-p9*` IDs, `4` blockers). |
| **`P9.06`** | [preregistered-power-equilibria-forecasts.md](./preregistered-power-equilibria-forecasts.md) (`28` forecasts, View `#76`) | Anchored `power_equilibria_and_coordination` forecasts (`2027–2040+`) directly on §7's bidirectional falsification thresholds. |
