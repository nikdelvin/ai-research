# Canonical Robot Platforms Catalog (`15 / 15` — `robot_platforms`)

> **Academic Research & Non-Investment-Advice Notice**: Strictly reproducible academic industrial-organization and robotics-scaling research anchored to audited public filings (`SEC EDGAR`), independent shipment trackers (`IFR`, `Omdia`, `Counterpoint`), and primary engineering disclosures. **Zero cross-OEM or cross-tracker pooled grand means** are computed (`IFR` commercial full-size vs. `Omdia`/`Counterpoint` broader definitions remain separated). Missing specs, undisclosed BOM/ASP figures, and unverified shipment counts stay honestly `unreported` / `null`. Nothing here is investment advice.
>
> **Live SQLite Anchor**: `robot_platforms` (`15` rows) & `v_robotics_oem_scaling_audit` (`12` `humanoid_bipedal` · `1` `humanoid_wheeled` [`galbot-g1`] · `1` `amr_warehouse` [`amazon-proteus-amr`] · `1` `industrial_arm` [`fanuc-industrial-6axis-ref`]). Cross-link: [Ring 2B Master Index](./README.md) · [Embodied Models Catalog (`27/27`)](./embodied-models-catalog.md) · [Humanoid Scaling & Optimus Audit (`P5.03`)](./humanoid-scaling-and-optimus-audit.md).

---

## 1. Master Platform Summary Matrix (`15 / 15`)

| Platform ID | Name | Org (`Country`) | Form Factor | Status | Payload / DoF / Hand | Target ASP | Claimed / Verified / Ratio | Linked VLAs | Claims |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| [`1x-neo`](#1x-neo) | 1X NEO Beta / Gamma | 1X Technologies (`NO`) | `humanoid_bipedal` | `commercial_pilot` | 20 kg / 37 / 15 | $30,000 | 10,000 / 200 / 50.00× | `1` | `1` |
| [`agibot-a2`](#agibot-a2) | AgiBot (Zhiyuan) Expedition A2 / Genie | AgiBot (Zhiyuan Robotics) (`CN`) | `humanoid_bipedal` | `commercial_pilot` | 15 kg / 40 / 12 | $35,000 | 15,000 / 12,000 / 1.30× | `2` | `1` |
| [`agility-digit`](#agility-digit) | Agility Robotics Digit | Agility Robotics (`US`) (CIK `0002074973`) | `humanoid_bipedal` | `commercial_pilot` | 16 kg / 30 / 2 | $100,000 | 10,000 / 200 / 50.00× | `0` | `1` |
| [`apptronik-apollo`](#apptronik-apollo) | Apptronik Apollo | Apptronik (`US`) | `humanoid_bipedal` | `commercial_pilot` | — kg / — / — | `unreported` | — / — / — | `1` | `0` |
| [`booster-t1`](#booster-t1) | Booster Robotics T1 / K1 | Booster Robotics (`CN`) | `humanoid_bipedal` | `commercial_pilot` | — kg / — / — | `unreported` | — / — / — | `0` | `0` |
| [`boston-dynamics-atlas-electric`](#boston-dynamics-atlas-electric) | Boston Dynamics Electric Atlas | Boston Dynamics (Hyundai Motor Group) (`US`) | `humanoid_bipedal` | `internal_pilot` | 25 kg / 36 / 13 | $120,000 | 30,000 / 100 / 300.00× | `2` | `1` |
| [`figure-02`](#figure-02) | Figure 02 / Figure 03 | Figure AI (`US`) | `humanoid_bipedal` | `commercial_pilot` | 20 kg / 40 / 16 | $50,000 | 100,000 / 500 / 200.00× | `2` | `1` |
| [`fourier-gr1`](#fourier-gr1) | Fourier GR-1 / GR-2 | Fourier Intelligence (Fourier) (`CN`) | `humanoid_bipedal` | `commercial_pilot` | — kg / — / — | `unreported` | — / — / — | `2` | `0` |
| [`leju-kuavo`](#leju-kuavo) | Leju KUAVO (Kuafu) | Leju Robotics (`CN`) | `humanoid_bipedal` | `commercial_pilot` | — kg / — / — | `unreported` | — / 650 / — | `0` | `0` |
| [`tesla-optimus-gen3`](#tesla-optimus-gen3) | Tesla Optimus (Gen 2 / Gen 3) | Tesla, Inc. (`US`) (CIK `0001318605`) | `humanoid_bipedal` | `internal_pilot` | 20 kg / 50 / 22 | $25,000 | 1,040,000 / 1,000 / 1040.00× | `1` | `3` |
| [`ubtech-walker-s`](#ubtech-walker-s) | UBTECH Walker S / Walker S2 / U1 | UBTECH Robotics Corp Ltd (`CN`) | `humanoid_bipedal` | `commercial_pilot` | 15 kg / 41 / 6 | `unreported` | 5,000 / 1,000 / 5.00× | `0` | `1` |
| [`unitree-g1`](#unitree-g1) | Unitree G1 / H2 | Unitree Robotics (`CN`) | `humanoid_bipedal` | `mass_production` | 5 kg / 43 / 7 | $16,000 | 20,000 / 10,000 / 2.00× | `3` | `1` |
| [`galbot-g1`](#galbot-g1) | Galbot G1 | Galbot (Beijing Galaxy General Robotics) (`CN`) | `humanoid_wheeled` | `commercial_pilot` | — kg / — / — | `unreported` | — / 1,100 / — | `0` | `0` |
| [`amazon-proteus-amr`](#amazon-proteus-amr) | Amazon Robotics Fleet (Proteus / Sequoia / Sparrow / Vulcan) | Amazon.com, Inc. (AWS) (`US`) (CIK `0001018724`) | `amr_warehouse` | `mass_production` | 800 kg / 6 / 0 | `unreported` | 250,000 / 200,000 / 1.30× | `0` | `0` |
| [`fanuc-industrial-6axis-ref`](#fanuc-industrial-6axis-ref) | FANUC R-2000 / M-20 Industrial 6-Axis Articulated Arm (Reference Baseline) | FANUC Corporation (`JP`) | `industrial_arm` | `mass_production` | 210 kg / 6 / 0 | $55,000 | 120,000 / 110,000 / 1.10× | `0` | `0` |

---

## 2. Individual 1:1 Platform Profiles (`15 / 15`)

<a id="1x-neo"></a>
### 1X NEO Beta / Gamma (`1x-neo`)

- **Organization**: 1X Technologies (`1x-technologies`, `NO`, `robotics_oem`) · **Form Factor**: `humanoid_bipedal` · **Status**: `commercial_pilot`
- **Hardware Specifications**: Payload 20 kg · Total DoF 37 · Hand DoF/hand 15 · Battery runtime 3 hr
- **Unit Economics (Disclosed/Estimated)**: Est. BOM $25,000 · Target ASP $30,000
- **Annual Production vs. Verified Shipments**: Claimed `10,000` · Verified `200` (2025) · Claimed/Verified Ratio: `50.00×`
- **Teleoperation & Human Supervision**: Product page explicitly discloses Expert Mode ('For complex tasks NEO doesn't know, an Expert from 1X can remotely supervise its actions at scheduled times to help it learn new abilities') alongside autonomous defaults for domestic Wave 3B data collection.
- **Embodied AI Stack**: 1X World Model + End-to-End Tendon-Driven Policy
- **Primary Use Cases**: `Domestic household chores and home assistance`, `Light eldercare support pilots`
- **Linked Embodied Models (`1`)**: [`1x-world-model-neo`](./embodied-models-catalog.md#1x-world-model-neo)
- **Linked Claim Audits (`1`)**: `claim-1x-neo-home-autonomy-and-expert-mode-2026` (`partially_verified`, Δ=9800)
- **Linked Ring 2B Milestones (`0`)**: None directly tagged
- **Canonical Sources (`5`)**: [`src-rob-ifr-service-2026`](../sources/digests/rob-ifr-service-2026.md) · [`src-rob-ifr-wr2026-pres-pdf`](../sources/digests/rob-ifr-wr2026-pres-pdf.md) · [`src-vla-1x-world-model`](../sources/digests/vla-1x-world-model.md) · [`src-vla-1x-neo-gamma`](../sources/digests/vla-1x-neo-gamma.md) · [`src-p503-1x-neo-product`](../sources/digests/p503-1x-neo-product.md)
- **Audit Notes**: P5.03 audited: soft tendon-driven low-mass (~30kg) architecture prioritizes inherent human-contact safety over heavy industrial payload and candidly documents Expert Mode human-in-the-loop supervision rather than claiming full zero-shot residential autonomy.

<a id="agibot-a2"></a>
### AgiBot (Zhiyuan) Expedition A2 / Genie (`agibot-a2`)

- **Organization**: AgiBot (Zhiyuan Robotics) (`agibot`, `CN`, `robotics_oem`) · **Form Factor**: `humanoid_bipedal` · **Status**: `commercial_pilot`
- **Hardware Specifications**: Payload 15 kg · Total DoF 40 · Hand DoF/hand 12 · Battery runtime 3 hr
- **Unit Economics (Disclosed/Estimated)**: Est. BOM $22,000 · Target ASP $35,000
- **Annual Production vs. Verified Shipments**: Claimed `15,000` · Verified `12,000` (2026-9M) · Claimed/Verified Ratio: `1.30×`
- **Teleoperation & Human Supervision**: Backed by dedicated AgiBot World large-scale teleoperation data factory; deployed primarily in commercial service, retail, and structured industrial pilots.
- **Embodied AI Stack**: AgiBot GO-1 Vision-Language-Latent-Action (ViLLA)
- **Primary Use Cases**: `Commercial service and exhibition reception`, `Structured electronics assembly and logistics pilots`
- **Linked Embodied Models (`2`)**: [`agibot-go-1`](./embodied-models-catalog.md#agibot-go-1), [`nvidia-groot-n1-6`](./embodied-models-catalog.md#nvidia-groot-n1-6)
- **Linked Claim Audits (`1`)**: `claim-agibot-2025-2026-volume-leadership-audit` (`verified`, Δ=0)
- **Linked Ring 2B Milestones (`1`)**: `2026-12-03` `ms-2026-12-counterpoint-q3-humanoid-shipments`
- **Canonical Sources (`4`)**: [`src-rob-cp-humanoid-h1-2026`](../sources/digests/rob-cp-humanoid-h1-2026.md) · [`src-rob-cp-humanoid-q3-2026`](../sources/digests/rob-cp-humanoid-q3-2026.md) · [`src-rob-agibot-omdia-2025`](../sources/digests/rob-agibot-omdia-2025.md) · [`src-rob-scmp-omdia-2025`](../sources/digests/rob-scmp-omdia-2025.md)
- **Audit Notes**: Global volume leader across 2025-2026 independent humanoid shipment trackers (Omdia 2025: 5,168 units / ~38-39% share; Counterpoint H1 2026: ~9,700 units / >43%; Q3 2026: 28.8% share of >16,000 units), leveraging China's dense domestic actuator supply chain.

<a id="agility-digit"></a>
### Agility Robotics Digit (`agility-digit`)

- **Organization**: Agility Robotics (`agility-robotics`, `US`, `robotics_oem`) · **SEC CIK**: `0002074973` · **Form Factor**: `humanoid_bipedal` · **Status**: `commercial_pilot`
- **Hardware Specifications**: Payload 16 kg · Total DoF 30 · Hand DoF/hand 2 · Battery runtime 3 hr
- **Unit Economics (Disclosed/Estimated)**: Est. BOM $60,000 · Target ASP $100,000
- **Annual Production vs. Verified Shipments**: Claimed `10,000` · Verified `200` (2025) · Claimed/Verified Ratio: `50.00×`
- **Teleoperation & Human Supervision**: First paid commercial Robots-as-a-Service (RaaS) humanoid tote-handling deployments (GXO Logistics / Spanx); intentionally uses simple 2-DoF paddle end-effectors to bypass dexterous-hand fragility.
- **Embodied AI Stack**: Agility Arc Fleet Orchestration + Whole-Body Control
- **Primary Use Cases**: `Warehouse tote transfer from AMRs to conveyors`, `Structured fulfillment center logistics`
- **Linked Embodied Models (`0`)**: None directly linked in `embodied_models` (`0`)
- **Linked Claim Audits (`1`)**: `claim-agility-robofab-10k-vs-gxo-commercial-2026` (`partially_verified`, Δ=9800)
- **Linked Ring 2B Milestones (`2`)**: `2023-09-18` `ms-2023-09-agility-robofab-humanoid-factory`, `2026-11-05` `ms-2026-11-agility-aglt-nasdaq-listing`
- **Canonical Sources (`5`)**: [`src-rob-ifr-service-2026`](../sources/digests/rob-ifr-service-2026.md) · [`src-rob-ifr-wr2026-pres-pdf`](../sources/digests/rob-ifr-wr2026-pres-pdf.md) · [`src-p503-agility-robofab-2023`](../sources/digests/p503-agility-robofab-2023.md) · [`src-p503-agility-gxo-expand`](../sources/digests/p503-agility-gxo-expand.md) · [`src-p503-agility-aglt-nasdaq`](../sources/digests/p503-agility-aglt-nasdaq.md)
- **Audit Notes**: P5.03 audited: Salem, OR RoboFab (70,000 sq ft) carries 10,000/yr nameplate ceiling. GXO Flowery Branch RaaS deployment surpassed 100,000 totes moved (Oct 2026), and Agility listed on Nasdaq as AGLT (~$465M gross capital, Nov 2026) — illustrating pragmatic trade-off sacrificing multi-finger dexterity for immediate paid commercial uptime.

<a id="apptronik-apollo"></a>
### Apptronik Apollo (`apptronik-apollo`)

- **Organization**: Apptronik (`apptronik`, `US`, `robotics_oem`) · **Form Factor**: `humanoid_bipedal` · **Status**: `commercial_pilot`
- **Hardware Specifications**: Payload `unreported` · Total DoF `unreported` · Hand DoF/hand `unreported` · Battery runtime `unreported`
- **Unit Economics (Disclosed/Estimated)**: Est. BOM `unreported` · Target ASP `unreported`
- **Annual Production vs. Verified Shipments**: Claimed `unreported` · Verified `unreported` (`period unreported`) · Claimed/Verified Ratio: `uncomputable`
- **Teleoperation & Human Supervision**: Commercial industrial humanoid evaluation platform partnered with Google DeepMind Gemini Robotics; continuous multi-shift autonomous-vs-teleop intervention ratio undisclosed.
- **Embodied AI Stack**: Apptronik Whole-Body Control & Google DeepMind Gemini Robotics
- **Primary Use Cases**: `Industrial logistics and manufacturing pilot evaluation`, `Generalist embodied VLA evaluation (Gemini Robotics)`
- **Linked Embodied Models (`1`)**: [`google-gemini-robotics`](./embodied-models-catalog.md#google-gemini-robotics)
- **Linked Claim Audits (`0`)**: None directly issued (`0`)
- **Linked Ring 2B Milestones (`1`)**: `2025-03-25` `ms-2025-03-deepmind-gemini-robotics-vla`
- **Canonical Sources (`2`)**: [`src-vla-arxiv-2503-20020`](../sources/digests/vla-arxiv-2503-20020.md) · [`src-vla-deepmind-gemini-robotics`](../sources/digests/vla-deepmind-gemini-robotics.md)
- **Audit Notes**: U.S. commercial humanoid evaluation platform for Google DeepMind Gemini Robotics (arXiv:2503.20020); undisclosed unit shipments, private BOM, ASP, and specs remain honestly null.

<a id="booster-t1"></a>
### Booster Robotics T1 / K1 (`booster-t1`)

- **Organization**: Booster Robotics (`booster-robotics`, `CN`, `robotics_oem`) · **Form Factor**: `humanoid_bipedal` · **Status**: `commercial_pilot`
- **Hardware Specifications**: Payload `unreported` · Total DoF `unreported` · Hand DoF/hand `unreported` · Battery runtime `unreported`
- **Unit Economics (Disclosed/Estimated)**: Est. BOM `unreported` · Target ASP `unreported`
- **Annual Production vs. Verified Shipments**: Claimed `unreported` · Verified `unreported` (`period unreported`) · Claimed/Verified Ratio: `uncomputable`
- **Teleoperation & Human Supervision**: Developer, academic research, education, and RoboCup competition humanoid platform; autonomous industrial uptime not applicable/undisclosed.
- **Embodied AI Stack**: Booster Robotics Developer SDK & RL Locomotion Stack
- **Primary Use Cases**: `Academic robotics education and developer kits`, `Humanoid locomotion research and RoboCup competitions`
- **Linked Embodied Models (`0`)**: None directly linked in `embodied_models` (`0`)
- **Linked Claim Audits (`0`)**: None directly issued (`0`)
- **Linked Ring 2B Milestones (`1`)**: `2026-12-03` `ms-2026-12-counterpoint-q3-humanoid-shipments`
- **Canonical Sources (`1`)**: [`src-rob-cp-humanoid-q3-2026`](../sources/digests/rob-cp-humanoid-q3-2026.md)
- **Audit Notes**: Counterpoint Q3 2026 #4 globally (5.3% share); integer shipment unit counts are not disclosed in the public summary and remain honestly null alongside private BOM, ASP, and hardware specs.

<a id="boston-dynamics-atlas-electric"></a>
### Boston Dynamics Electric Atlas (`boston-dynamics-atlas-electric`)

- **Organization**: Boston Dynamics (Hyundai Motor Group) (`boston-dynamics`, `US`, `robotics_oem`) · **Form Factor**: `humanoid_bipedal` · **Status**: `internal_pilot`
- **Hardware Specifications**: Payload 25 kg · Total DoF 36 · Hand DoF/hand 13 · Battery runtime 4 hr
- **Unit Economics (Disclosed/Estimated)**: Est. BOM $75,000 · Target ASP $120,000
- **Annual Production vs. Verified Shipments**: Claimed `30,000` · Verified `100` (2025) · Claimed/Verified Ratio: `300.00×`
- **Teleoperation & Human Supervision**: Autonomous automotive engine-cover sequencing pilots inside Hyundai Motor Group Metaplant America (HMGMA / RMAC) with Toyota Research Institute (TRI) Large Behavior Model collaboration.
- **Embodied AI Stack**: Boston Dynamics Whole-Body Control + TRI Large Behavior Models
- **Primary Use Cases**: `Heavy automotive parts sequencing`, `Industrial material handling`
- **Linked Embodied Models (`2`)**: [`tri-lbm`](./embodied-models-catalog.md#tri-lbm), [`boston-dynamics-atlas-rl`](./embodied-models-catalog.md#boston-dynamics-atlas-rl)
- **Linked Claim Audits (`1`)**: `claim-boston-dynamics-atlas-30k-hyundai-scale-2026` (`pending`)
- **Linked Ring 2B Milestones (`1`)**: `2025-07-07` `ms-2025-07-tri-lbm-blind-randomized-eval`
- **Canonical Sources (`5`)**: [`src-rob-ifr-service-2026`](../sources/digests/rob-ifr-service-2026.md) · [`src-rob-ifr-wr2026-pres-pdf`](../sources/digests/rob-ifr-wr2026-pres-pdf.md) · [`src-p503-bd-atlas-electric`](../sources/digests/p503-bd-atlas-electric.md) · [`src-p503-bd-atlas-evolution`](../sources/digests/p503-bd-atlas-evolution.md) · [`src-p503-bd-robot-hands`](../sources/digests/p503-bd-robot-hands.md)
- **Audit Notes**: P5.03 audited: superhuman 360-degree joint articulation paired with Oct 2026 directly actuated 13-DoF industrial hand built for sim-to-real RL and durability rather than fragile human mimicry; Dec 2026 blog confirms HMGMA RMAC pilot sequencing.

<a id="figure-02"></a>
### Figure 02 / Figure 03 (`figure-02`)

- **Organization**: Figure AI (`figure-ai`, `US`, `robotics_oem`) · **Form Factor**: `humanoid_bipedal` · **Status**: `commercial_pilot`
- **Hardware Specifications**: Payload 20 kg · Total DoF 40 · Hand DoF/hand 16 · Battery runtime 5 hr
- **Unit Economics (Disclosed/Estimated)**: Est. BOM $45,000 · Target ASP $50,000
- **Annual Production vs. Verified Shipments**: Claimed `100,000` · Verified `500` (2025) · Claimed/Verified Ratio: `200.00×`
- **Teleoperation & Human Supervision**: Structured automotive sheet-metal loading pilots (BMW Spartanburg) and logistics parcel handling using onboard Helix VLA; human supervision required for exception recovery.
- **Embodied AI Stack**: Figure Helix Dual-System VLA (7Hz semantic + 200Hz visuomotor)
- **Primary Use Cases**: `Automotive body-shop sheet-metal insertion`, `Logistics parcel sorting and warehouse handling`
- **Linked Embodied Models (`2`)**: [`figure-helix`](./embodied-models-catalog.md#figure-helix), [`figure-helix-02`](./embodied-models-catalog.md#figure-helix-02)
- **Linked Claim Audits (`1`)**: `claim-figure-botq-100k-and-bmw-pilot-2025` (`partially_verified`, Δ=99500)
- **Linked Ring 2B Milestones (`2`)**: `2025-02-20` `ms-2025-02-figure-helix-dual-system-vla`, `2026-01-27` `ms-2026-01-figure-helix-02-1khz-system0`
- **Canonical Sources (`5`)**: [`src-rob-ifr-service-2026`](../sources/digests/rob-ifr-service-2026.md) · [`src-rob-ifr-wr2026-pres-pdf`](../sources/digests/rob-ifr-wr2026-pres-pdf.md) · [`src-p503-figure-botq-2025`](../sources/digests/p503-figure-botq-2025.md) · [`src-p503-figure-bmw-2025`](../sources/digests/p503-figure-bmw-2025.md) · [`src-p503-figure-03-2025`](../sources/digests/p503-figure-03-2025.md)
- **Audit Notes**: P5.03 audited: transitioned from OpenAI partnership to proprietary Helix VLA. BotQ (Mar 2025) targets 12,000/yr initial line and 100,000 robots (3,000,000 actuators) over 4 years; 11-month BMW Spartanburg Figure 02 pilot loaded 90,000+ parts across 1,250+ runtime hours (30,000+ X3 vehicles) prior to retiring F.02 for Figure 03 (Oct 2025 paperclip-sensitivity custom tactile hands).

<a id="fourier-gr1"></a>
### Fourier GR-1 / GR-2 (`fourier-gr1`)

- **Organization**: Fourier Intelligence (Fourier) (`fourier-intelligence`, `CN`, `robotics_oem`) · **Form Factor**: `humanoid_bipedal` · **Status**: `commercial_pilot`
- **Hardware Specifications**: Payload `unreported` · Total DoF `unreported` · Hand DoF/hand `unreported` · Battery runtime `unreported`
- **Unit Economics (Disclosed/Estimated)**: Est. BOM `unreported` · Target ASP `unreported`
- **Annual Production vs. Verified Shipments**: Claimed `unreported` · Verified `unreported` (`period unreported`) · Claimed/Verified Ratio: `uncomputable`
- **Teleoperation & Human Supervision**: Primary real-world humanoid evaluation embodiment for NVIDIA GR00T N1 (88h teleop + 827h synthetic video) and GR00T N1.5 bimanual tasks; continuous production intervention ratio undisclosed.
- **Embodied AI Stack**: Fourier Control Stack & Third-Party VLAs (NVIDIA GR00T N1 / N1.5)
- **Primary Use Cases**: `Bimanual manipulation research and VLA evaluation`, `Industrial and rehabilitation/service pilot programs`
- **Linked Embodied Models (`2`)**: [`nvidia-groot-n1`](./embodied-models-catalog.md#nvidia-groot-n1), [`nvidia-groot-n1-5`](./embodied-models-catalog.md#nvidia-groot-n1-5)
- **Linked Claim Audits (`0`)**: None directly issued (`0`)
- **Linked Ring 2B Milestones (`1`)**: `2025-03-18` `ms-2025-03-nvidia-groot-n1-open-humanoid-vla`
- **Canonical Sources (`2`)**: [`src-rob-scmp-omdia-2025`](../sources/digests/rob-scmp-omdia-2025.md) · [`src-vla-arxiv-2503-14734`](../sources/digests/vla-arxiv-2503-14734.md)
- **Audit Notes**: Omdia 2025 top Chinese humanoid shipper and primary real-world evaluation embodiment for NVIDIA GR00T N1/N1.5; undisclosed unit totals, BOM, ASP, and detailed specs remain honestly null.

<a id="leju-kuavo"></a>
### Leju KUAVO (Kuafu) (`leju-kuavo`)

- **Organization**: Leju Robotics (`leju-robotics`, `CN`, `robotics_oem`) · **Form Factor**: `humanoid_bipedal` · **Status**: `commercial_pilot`
- **Hardware Specifications**: Payload `unreported` · Total DoF `unreported` · Hand DoF/hand `unreported` · Battery runtime `unreported`
- **Unit Economics (Disclosed/Estimated)**: Est. BOM `unreported` · Target ASP `unreported`
- **Annual Production vs. Verified Shipments**: Claimed `unreported` · Verified `650` (2026-H1) · Claimed/Verified Ratio: `uncomputable`
- **Teleoperation & Human Supervision**: Deployed across industrial and commercial service pilots in China; continuous autonomous-vs-teleop intervention ratio undisclosed.
- **Embodied AI Stack**: Leju KUAVO Embodied Control & Open-Ecosystem Policies
- **Primary Use Cases**: `Structured manufacturing and logistics pilots`, `Commercial service and research demonstrations`
- **Linked Embodied Models (`0`)**: None directly linked in `embodied_models` (`0`)
- **Linked Claim Audits (`0`)**: None directly issued (`0`)
- **Linked Ring 2B Milestones (`0`)**: None directly tagged
- **Canonical Sources (`3`)**: [`src-rob-cp-humanoid-2025`](../sources/digests/rob-cp-humanoid-2025.md) · [`src-rob-cp-humanoid-h1-2026`](../sources/digests/rob-cp-humanoid-h1-2026.md) · [`src-rob-scmp-omdia-2025`](../sources/digests/rob-scmp-omdia-2025.md)
- **Audit Notes**: Counterpoint 2025 (5% share) and H1 2026 #5 globally (650 units, 2.9% share). Private BOM, ASP, payload, DoF, and battery runtime kept honestly null.

<a id="tesla-optimus-gen3"></a>
### Tesla Optimus (Gen 2 / Gen 3) (`tesla-optimus-gen3`)

- **Organization**: Tesla, Inc. (`tesla`, `US`, `robotics_oem`) · **SEC CIK**: `0001318605` · **Form Factor**: `humanoid_bipedal` · **Status**: `internal_pilot`
- **Hardware Specifications**: Payload 20 kg · Total DoF 50 · Hand DoF/hand 22 · Battery runtime 4 hr
- **Unit Economics (Disclosed/Estimated)**: Est. BOM $30,000 · Target ASP $25,000
- **Annual Production vs. Verified Shipments**: Claimed `1,040,000` · Verified `1,000` (2025) · Claimed/Verified Ratio: `1040.00×`
- **Teleoperation & Human Supervision**: Internal Fremont pilot & Optimus Academy data-collection fleet; teleoperation and remote-assisted demonstrations documented alongside autonomous neural policy rollouts.
- **Embodied AI Stack**: Tesla End-to-End Vision-Action Neural Stack (FSD lineage)
- **Primary Use Cases**: `Internal EV factory battery-cell sorting and parts kitting`, `General repetitive factory & future domestic tasks`
- **Linked Embodied Models (`1`)**: [`tesla-optimus-e2e-vla`](./embodied-models-catalog.md#tesla-optimus-e2e-vla)
- **Linked Claim Audits (`3`)**: `claim-tesla-optimus-2025-5k-target-vs-shipments` (`falsified`, Δ=4000); `claim-tesla-optimus-20k-week-physical-feasibility-2026` (`inflated_or_cherrypicked`, Δ=1039000); `claim-tesla-optimus-20k-week` (`pending`)
- **Linked Ring 2B Milestones (`1`)**: `2024-02-27` `ms-2024-02-goldman-sachs-humanoid-38b-forecast`
- **Canonical Sources (`6`)**: [`src-tesla-optimus-20k-week-2026`](../sources/digests/tesla-optimus-20k-week-2026.md) · [`src-p503-tesla-10k-fy2025`](../sources/digests/p503-tesla-10k-fy2025.md) · [`src-vla-tesla-10q-q3-2026`](../sources/digests/vla-tesla-10q-q3-2026.md) · [`src-p503-tesla-def14a-2026`](../sources/digests/p503-tesla-def14a-2026.md) · [`src-rob-cp-humanoid-2025`](../sources/digests/rob-cp-humanoid-2025.md) · [`src-rob-ifr-wr2026-pres-pdf`](../sources/digests/rob-ifr-wr2026-pres-pdf.md)
- **Audit Notes**: P5.03 audited: targets 20,000 units/week (~1.04M/yr; 2026 DEF 14A Milestone #3 references '1 million bots delivered') — 1.72x IFR 2025 global industrial robot output (603,307) and 27.37x cumulative Q3 2026 humanoids (~38,000). FY2025 Form 10-K ($94.83B rev, $6.41B R&D, $8.53B CapEx, 1.66M vehicles) discloses zero Optimus deliveries or segment revenue; Counterpoint 2025 implies ~5% share (~800-1,000 pilot units). Requires 2,080-4,160 t/yr NdFeB, 29.1M-52.0M actuators/yr (8.04x-14.37x global industrial), and 45.76M hand DoFs/yr; 22-DoF hand durability remains the #1 bottleneck.

<a id="ubtech-walker-s"></a>
### UBTECH Walker S / Walker S2 / U1 (`ubtech-walker-s`)

- **Organization**: UBTECH Robotics Corp Ltd (`ubtech-robotics`, `CN`, `robotics_oem`) · **Form Factor**: `humanoid_bipedal` · **Status**: `commercial_pilot`
- **Hardware Specifications**: Payload 15 kg · Total DoF 41 · Hand DoF/hand 6 · Battery runtime 3 hr
- **Unit Economics (Disclosed/Estimated)**: Est. BOM `unreported` · Target ASP `unreported`
- **Annual Production vs. Verified Shipments**: Claimed `5,000` · Verified `1,000` (2026-H1) · Claimed/Verified Ratio: `5.00×`
- **Teleoperation & Human Supervision**: Deployed across automotive/3C manufacturing pilots (Walker S) and commercial reception/service venues (U1 bionic lineup); multi-robot coordination via BrainNet 2.0 + Co-Agent.
- **Embodied AI Stack**: UBTECH BrainNet 2.0 + Co-Agent Multi-Robot Collaboration
- **Primary Use Cases**: `Automotive and 3C electronics factory pilots`, `Commercial reception, guidance, and exhibition services`
- **Linked Embodied Models (`0`)**: None directly linked in `embodied_models` (`0`)
- **Linked Claim Audits (`1`)**: `claim-ubtech-walker-s-2026-guidance-ramp` (`partially_verified`, Δ=4000)
- **Linked Ring 2B Milestones (`0`)**: None directly tagged
- **Canonical Sources (`3`)**: [`src-rob-cp-humanoid-2025`](../sources/digests/rob-cp-humanoid-2025.md) · [`src-rob-cp-humanoid-h1-2026`](../sources/digests/rob-cp-humanoid-h1-2026.md) · [`src-rob-cp-humanoid-q3-2026`](../sources/digests/rob-cp-humanoid-q3-2026.md)
- **Audit Notes**: HKEX-listed humanoid pioneer; Counterpoint tracked marginally over 5% share in 2025, ~1,000 units (4.4% share) in H1 2026, and a surge to #3 globally at 19.8% share in Q3 2026 (management raised 2026 Walker S guidance from 2,000-3,000 to 5,000 units).

<a id="unitree-g1"></a>
### Unitree G1 / H2 (`unitree-g1`)

- **Organization**: Unitree Robotics (`unitree-robotics`, `CN`, `robotics_oem`) · **Form Factor**: `humanoid_bipedal` · **Status**: `mass_production`
- **Hardware Specifications**: Payload 5 kg · Total DoF 43 · Hand DoF/hand 7 · Battery runtime 2 hr
- **Unit Economics (Disclosed/Estimated)**: Est. BOM $9,000 · Target ASP $16,000
- **Annual Production vs. Verified Shipments**: Claimed `20,000` · Verified `10,000` (2026-9M) · Claimed/Verified Ratio: `2.00×`
- **Teleoperation & Human Supervision**: Widely used as an affordable hardware platform for reinforcement learning, teleop datasets, and academic labs rather than autonomous multi-shift industrial work.
- **Embodied AI Stack**: UnifoLM / Open-Ecosystem RL & Third-Party VLA Policies
- **Primary Use Cases**: `Research labs, robotics developer kits, and education`, `Commercial demonstrations and light inspection`
- **Linked Embodied Models (`3`)**: [`nvidia-groot-n1-6`](./embodied-models-catalog.md#nvidia-groot-n1-6), [`unitree-unifolm-wma-0`](./embodied-models-catalog.md#unitree-unifolm-wma-0), [`cmu-nvidia-asap`](./embodied-models-catalog.md#cmu-nvidia-asap)
- **Linked Claim Audits (`1`)**: `claim-unitree-g1-bom-compression-and-shipments-2026` (`verified`, Δ=0)
- **Linked Ring 2B Milestones (`1`)**: `2026-12-03` `ms-2026-12-counterpoint-q3-humanoid-shipments`
- **Canonical Sources (`3`)**: [`src-rob-cp-humanoid-h1-2026`](../sources/digests/rob-cp-humanoid-h1-2026.md) · [`src-rob-cp-humanoid-q3-2026`](../sources/digests/rob-cp-humanoid-q3-2026.md) · [`src-rob-scmp-omdia-2025`](../sources/digests/rob-scmp-omdia-2025.md)
- **Audit Notes**: Demonstrates aggressive Chinese hardware BOM compression (~$16k base ASP), shipping 4,200 units in 2025 (Omdia, 32%), >7,000 in H1 2026 (Counterpoint, 31%), and 26.1% share in Q3 2026; audited deployments remain skewed toward R&D/education/entertainment.

<a id="galbot-g1"></a>
### Galbot G1 (`galbot-g1`)

- **Organization**: Galbot (Beijing Galaxy General Robotics) (`galbot`, `CN`, `robotics_oem`) · **Form Factor**: `humanoid_wheeled` · **Status**: `commercial_pilot`
- **Hardware Specifications**: Payload `unreported` · Total DoF `unreported` · Hand DoF/hand `unreported` · Battery runtime `unreported`
- **Unit Economics (Disclosed/Estimated)**: Est. BOM `unreported` · Target ASP `unreported`
- **Annual Production vs. Verified Shipments**: Claimed `unreported` · Verified `1,100` (2026-H1) · Claimed/Verified Ratio: `uncomputable`
- **Teleoperation & Human Supervision**: Wheeled dual-arm humanoid deployed in unmanned retail kiosks (Galaxy Space Capsule) and Meituan pharmacy fulfillment pilots; teleop-vs-autonomy ratio undisclosed.
- **Embodied AI Stack**: Galbot GraspVLA / TrackVLA & Embodied Foundation Policies
- **Primary Use Cases**: `Unmanned retail kiosk fulfillment (Galaxy Space Capsule)`, `Pharmacy picking and structured commercial logistics`
- **Linked Embodied Models (`0`)**: None directly linked in `embodied_models` (`0`)
- **Linked Claim Audits (`0`)**: None directly issued (`0`)
- **Linked Ring 2B Milestones (`1`)**: `2026-12-03` `ms-2026-12-counterpoint-q3-humanoid-shipments`
- **Canonical Sources (`2`)**: [`src-rob-cp-humanoid-h1-2026`](../sources/digests/rob-cp-humanoid-h1-2026.md) · [`src-rob-cp-humanoid-q3-2026`](../sources/digests/rob-cp-humanoid-q3-2026.md)
- **Audit Notes**: Counterpoint H1 2026 #3 globally (>1,100 units, ~5% share) and Q3 2026 #5 (5.0% share); closes the humanoid_wheeled form-factor taxonomy gap. Private BOM, ASP, payload, DoF, and runtime kept honestly null.

<a id="amazon-proteus-amr"></a>
### Amazon Robotics Fleet (Proteus / Sequoia / Sparrow / Vulcan) (`amazon-proteus-amr`)

- **Organization**: Amazon.com, Inc. (AWS) (`amazon`, `US`, `hyperscaler`) · **SEC CIK**: `0001018724` · **Form Factor**: `amr_warehouse` · **Status**: `mass_production`
- **Hardware Specifications**: Payload 800 kg · Total DoF 6 · Hand DoF/hand 0 · Battery runtime 12 hr
- **Unit Economics (Disclosed/Estimated)**: Est. BOM $15,000 · Target ASP `unreported`
- **Annual Production vs. Verified Shipments**: Claimed `250,000` · Verified `200,000` (2025) · Claimed/Verified Ratio: `1.30×`
- **Teleoperation & Human Supervision**: Fully autonomous production fulfillment fleet exceeding 750,000-1,000,000 deployed mobile robots globally; exception handling performed by onsite human associates.
- **Embodied AI Stack**: Amazon Fleet Orchestration + Tactile/Vision Picking (Sparrow/Vulcan)
- **Primary Use Cases**: `Goods-to-person warehouse pod transport`, `High-speed fulfillment picking, sorting, and palletizing`
- **Linked Embodied Models (`0`)**: None directly linked in `embodied_models` (`0`)
- **Linked Claim Audits (`0`)**: None directly issued (`0`)
- **Linked Ring 2B Milestones (`2`)**: `2022-06-21` `ms-2022-06-amazon-520k-robotic-drive-units`, `2025-06-30` `ms-2025-06-amazon-1m-robots-deepfleet`
- **Canonical Sources (`7`)**: [`src-rob-amzn-520k-2022`](../sources/digests/rob-amzn-520k-2022.md) · [`src-rob-amzn-750k-2023`](../sources/digests/rob-amzn-750k-2023.md) · [`src-rob-amzn-vulcan-2025`](../sources/digests/rob-amzn-vulcan-2025.md) · [`src-rob-amzn-1m-2025`](../sources/digests/rob-amzn-1m-2025.md) · [`src-rob-amzn-10k-fy2022`](../sources/digests/rob-amzn-10k-fy2022.md) · [`src-rob-amzn-10k-fy2023`](../sources/digests/rob-amzn-10k-fy2023.md) · [`src-amazon-10k-fy2025`](../sources/digests/amazon-10k-fy2025.md)
- **Audit Notes**: Empirical gold-standard proof of non-humanoid physical automation at scale: 520,000 (2022) -> 750,000 (2023) -> 1,000,000 (mid-2025, DeepFleet) specialized wheeled AMRs + tactile arms (Vulcan) across >300 sites.

<a id="fanuc-industrial-6axis-ref"></a>
### FANUC R-2000 / M-20 Industrial 6-Axis Articulated Arm (Reference Baseline) (`fanuc-industrial-6axis-ref`)

- **Organization**: FANUC Corporation (`fanuc`, `JP`, `robotics_oem`) · **Form Factor**: `industrial_arm` · **Status**: `mass_production`
- **Hardware Specifications**: Payload 210 kg · Total DoF 6 · Hand DoF/hand 0 · Battery runtime `unreported`
- **Unit Economics (Disclosed/Estimated)**: Est. BOM $25,000 · Target ASP $55,000
- **Annual Production vs. Verified Shipments**: Claimed `120,000` · Verified `110,000` (2025) · Claimed/Verified Ratio: `1.10×`
- **Teleoperation & Human Supervision**: Zero teleoperation; deterministic caged 24/7 multi-decade operation (>100,000 hr MTBF) anchored to factory power.
- **Embodied AI Stack**: Deterministic Servo Kinematics + Vision-Guided Bin Picking
- **Primary Use Cases**: `Automotive spot welding, painting, and heavy assembly`, `High-throughput electronics and palletizing cells`
- **Linked Embodied Models (`0`)**: None directly linked in `embodied_models` (`0`)
- **Linked Claim Audits (`0`)**: None directly issued (`0`)
- **Linked Ring 2B Milestones (`1`)**: `2026-09-24` `ms-2026-09-ifr-world-robotics-5m-stock`
- **Canonical Sources (`2`)**: [`src-rob-ifr-wr2026-global`](../sources/digests/rob-ifr-wr2026-global.md) · [`src-rob-reliamag-wr2026-summary`](../sources/digests/rob-reliamag-wr2026-summary.md)
- **Audit Notes**: Benchmark baseline representing mature IFR industrial robotics (603,307 global installations in 2025, 5,079,078 operational stock): sets the reliability, speed, and TCO hurdle humanoids must beat.
