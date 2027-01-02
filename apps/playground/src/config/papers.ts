import type { RingGroupId } from './lenses'

export type PaperStatus = 'live' | 'planned'

export interface PaperEntry {
  readonly index: number
  readonly roman: string
  readonly slug: string
  readonly shortTitle: string
  readonly title: string
  readonly ringGroup: RingGroupId
  readonly ringLabel: string
  readonly accentHex: string
  readonly stepId: string
  readonly status: PaperStatus
  readonly paperHref: string
  readonly fallbackLensHref: string
}

export const PAPERS: readonly PaperEntry[] = [
  {
    index: 1,
    roman: 'I',
    slug: '01-epochs-scaling',
    shortTitle: 'Epochs & Scaling',
    title: 'Capability Epochs, 4-Factor Growth & Compute Pareto',
    ringGroup: '1A',
    ringLabel: '1A',
    accentHex: '#22d3ee',
    stepId: 'P13.03',
    status: 'planned',
    paperHref: '/papers/01-epochs-scaling',
    fallbackLensHref: '/lens/01-progress'
  },
  {
    index: 2,
    roman: 'II',
    slug: '02-training-data-universe',
    shortTitle: 'Training Data Universe',
    title: 'Global Training Corpora, Usage Ledger & Slopification',
    ringGroup: '1B',
    ringLabel: '1B',
    accentHex: '#38bdf8',
    stepId: 'P13.04',
    status: 'planned',
    paperHref: '/papers/02-training-data-universe',
    fallbackLensHref: '/lens/05-corpora'
  },
  {
    index: 3,
    roman: 'III',
    slug: '03-infra-spof-capital',
    shortTitle: 'Infra, SPOFs & Capital',
    title: 'Physical Data Centers, 19 SPOFs, Credit & Bubble Forensics',
    ringGroup: '2 & 3A',
    ringLabel: '2',
    accentHex: '#fbbf24',
    stepId: 'P13.05',
    status: 'planned',
    paperHref: '/papers/03-infra-spof-capital',
    fallbackLensHref: '/lens/06-macro?section=capital'
  },
  {
    index: 4,
    roman: 'IV',
    slug: '04-long-duree-macro-geopolitics',
    shortTitle: 'Long-Durée & Geopolitics',
    title: 'Kondratiev Waves, Sovereign Debt, China Silicon & Metascience',
    ringGroup: '2 & 3A',
    ringLabel: '3A',
    accentHex: '#fbbf24',
    stepId: 'P13.06',
    status: 'planned',
    paperHref: '/papers/04-long-duree-macro-geopolitics',
    fallbackLensHref: '/lens/06-macro?section=geopolitics'
  },
  {
    index: 5,
    roman: 'V',
    slug: '05-audits-security-trajectories',
    shortTitle: 'Audits, Security & Futures',
    title: 'Measurement Validity, Defensive AI Security & 2027–2040+ Regimes',
    ringGroup: '4',
    ringLabel: '4',
    accentHex: '#fb7185',
    stepId: 'P13.07',
    status: 'planned',
    paperHref: '/papers/05-audits-security-trajectories',
    fallbackLensHref: '/lens/07-trajectories'
  },
  {
    index: 6,
    roman: 'VI',
    slug: '06-embodied-ai-robotics',
    shortTitle: 'Embodied AI & Robotics',
    title: 'VLA Models, IFR Scaling Audits, TCO & Dual-Front Labor',
    ringGroup: '2B',
    ringLabel: '2B',
    accentHex: '#34d399',
    stepId: 'P13.08',
    status: 'planned',
    paperHref: '/papers/06-embodied-ai-robotics',
    fallbackLensHref: '/lens/08-robotics'
  },
  {
    index: 7,
    roman: 'VII',
    slug: '07-figures-behind',
    shortTitle: 'Figures Behind',
    title: 'Decision-Makers, Power Networks & Revealed-Preference Shifts',
    ringGroup: '3B',
    ringLabel: '3B',
    accentHex: '#a78bfa',
    stepId: 'P13.09',
    status: 'planned',
    paperHref: '/papers/07-figures-behind',
    fallbackLensHref: '/lens/09-people'
  },
  {
    index: 8,
    roman: 'VIII',
    slug: '08-modular-brains-cognition',
    shortTitle: 'Modular Brains & BCI',
    title: 'Inverse-Moravec Law, Bandwidth Ceilings & Cognitive Prosthetics',
    ringGroup: '3C',
    ringLabel: '3C',
    accentHex: '#22d3ee',
    stepId: 'P13.10',
    status: 'planned',
    paperHref: '/papers/08-modular-brains-cognition',
    fallbackLensHref: '/lens/10-cognition'
  },
  {
    index: 9,
    roman: 'IX',
    slug: '09-neurochemical-power-equilibria',
    shortTitle: 'Drives & Power Equilibria',
    title: 'Neuromodulatory Circuits, Niche Construction & Power-ESS',
    ringGroup: '3D',
    ringLabel: '3D',
    accentHex: '#fb7185',
    stepId: 'P13.11',
    status: 'planned',
    paperHref: '/papers/09-neurochemical-power-equilibria',
    fallbackLensHref: '/lens/11-evolutionary'
  },
  {
    index: 10,
    roman: 'X',
    slug: '10-software-history-ownership',
    shortTitle: 'Software & Ownership',
    title: '75-Year Software Supply, Survival & Ownership Erosion (1948–2026+)',
    ringGroup: '2C',
    ringLabel: '2C',
    accentHex: '#94a3b8',
    stepId: 'P13.12',
    status: 'planned',
    paperHref: '/papers/10-software-history-ownership',
    fallbackLensHref: '/lens/12-software-history'
  },
  {
    index: 11,
    roman: 'XI',
    slug: '11-saas-apocalypse-archetypes',
    shortTitle: 'SaaS & Post-AI Archetypes',
    title: 'AI-Era SaaS Shakeout & 2026–2031 Post-AI Product Architecture',
    ringGroup: '2D',
    ringLabel: '2D',
    accentHex: '#fbbf24',
    stepId: 'P13.13',
    status: 'planned',
    paperHref: '/papers/11-saas-apocalypse-archetypes',
    fallbackLensHref: '/lens/13-saas-apocalypse'
  },
  {
    index: 12,
    roman: 'XII',
    slug: '12-cross-domain-synthesis',
    shortTitle: 'Cross-Domain Synthesis',
    title: 'Capstone Coupling of 11 Rings, 119 Findings & Joint Regime Odds',
    ringGroup: 'X',
    ringLabel: 'X',
    accentHex: '#34d399',
    stepId: 'P13.14',
    status: 'planned',
    paperHref: '/papers/12-cross-domain-synthesis',
    fallbackLensHref: '/lens/14-synthesis'
  },
  {
    index: 13,
    roman: 'XIII',
    slug: '13-methodology-agentic-science',
    shortTitle: 'Methodology & Ops',
    title: 'Meta-Science & Zero-PII Telemetry of Autonomous Human–AI Research',
    ringGroup: 'M',
    ringLabel: 'M',
    accentHex: '#a78bfa',
    stepId: 'P13.15',
    status: 'planned',
    paperHref: '/papers/13-methodology-agentic-science',
    fallbackLensHref: '/lens/15-methodology'
  }
] as const

export const resolvePaperHref = (paper: PaperEntry): string =>
  paper.status === 'live' ? paper.paperHref : paper.fallbackLensHref

export const hasLivePapers = (): boolean => PAPERS.some((paper) => paper.status === 'live')
