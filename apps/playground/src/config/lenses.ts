export type LensStatus = 'live' | 'planned'

export type RingGroupId = '1A' | '1B' | '2 & 3A' | '4' | '2B' | '3B' | '3C' | '3D' | '2C' | '2D' | 'X' | 'M'

export interface RingGroupSpec {
  readonly id: RingGroupId
  readonly label: string
  readonly shortLabel: string
  readonly accentHex: string
}

export interface LensEntry {
  readonly index: number
  readonly slug: string
  readonly href: string
  readonly title: string
  readonly shortTitle: string
  readonly ringGroup: RingGroupId
  readonly ringLabel: string
  readonly paper: string
  readonly stepId: string
  readonly status: LensStatus
  readonly hook: string
  readonly primaryViews: readonly string[]
  readonly featureDir: string
}

export interface OverviewEntry {
  readonly href: '/'
  readonly title: string
  readonly shortTitle: string
  readonly ringLabel: string
  readonly paper: string
  readonly stepId: 'P12.01'
  readonly status: 'live'
  readonly hook: string
}

export const OVERVIEW_ENTRY: OverviewEntry = {
  href: '/',
  title: 'AI Research Observatory',
  shortTitle: 'Overview',
  ringLabel: 'Ring 00',
  paper: '13 Papers',
  stepId: 'P12.01',
  status: 'live',
  hook: 'Unified 15-lens empirical cockpit spanning 2017 Transformers through 2040+ regime priors.'
}

export const RING_GROUPS: readonly RingGroupSpec[] = [
  { id: '1A', label: 'Ring 1A · Capabilities & Scaling', shortLabel: '1A', accentHex: '#22d3ee' },
  { id: '1B', label: 'Ring 1B · Data Universe', shortLabel: '1B', accentHex: '#38bdf8' },
  { id: '2 & 3A', label: 'Rings 2 & 3A · Infra & Macro', shortLabel: '2·3A', accentHex: '#fbbf24' },
  { id: '4', label: 'Ring 4 · Audits & Trajectories', shortLabel: '4', accentHex: '#fb7185' },
  { id: '2B', label: 'Ring 2B · Embodied Robotics', shortLabel: '2B', accentHex: '#34d399' },
  { id: '3B', label: 'Ring 3B · Figures Behind', shortLabel: '3B', accentHex: '#a78bfa' },
  { id: '3C', label: 'Ring 3C · Cognition & BCI', shortLabel: '3C', accentHex: '#22d3ee' },
  { id: '3D', label: 'Ring 3D · Power Equilibria', shortLabel: '3D', accentHex: '#fb7185' },
  { id: '2C', label: 'Ring 2C · Software History', shortLabel: '2C', accentHex: '#94a3b8' },
  { id: '2D', label: 'Ring 2D · Post-AI SaaS', shortLabel: '2D', accentHex: '#fbbf24' },
  { id: 'X', label: 'Ring X · Synthesis Epilogue', shortLabel: 'X', accentHex: '#34d399' },
  { id: 'M', label: 'Ring M · Meta-Science Ops', shortLabel: 'M', accentHex: '#a78bfa' }
] as const

export const LENSES: readonly LensEntry[] = [
  {
    index: 1,
    slug: '01-progress',
    href: '/lens/01-progress',
    title: 'Progress, Epochs & 4-Factor Growth',
    shortTitle: '01 Progress',
    ringGroup: '1A',
    ringLabel: 'Ring 1A',
    paper: 'Paper I',
    stepId: 'P12.02',
    status: 'live',
    hook: 'ECI capability curves, epoch breaks, METR 50/80% horizons, saturation waves.',
    primaryViews: ['v_model_coverage_inventory', 'v_benchmark_catalog', 'analyze:ring1a'],
    featureDir: 'src/features/progress/'
  },
  {
    index: 2,
    slug: '02-lineage',
    href: '/lens/02-lineage',
    title: 'Model Lineage Tree & Side-by-Side Diff',
    shortTitle: '02 Lineage',
    ringGroup: '1A',
    ringLabel: 'Ring 1A',
    paper: 'Paper I',
    stepId: 'P12.03',
    status: 'live',
    hook: '2017–2026+ genealogy tree with architecture, parameter, and harness-matched eval diffs.',
    primaryViews: ['v_model_lineage', 'v_model_coverage_inventory', 'v_benchmark_catalog'],
    featureDir: 'src/features/lineage/'
  },
  {
    index: 3,
    slug: '03-economics',
    href: '/lens/03-economics',
    title: 'Economics, Pareto & Proliferation Lag',
    shortTitle: '03 Economics',
    ringGroup: '1A',
    ringLabel: 'Ring 1A',
    paper: 'Paper I',
    stepId: 'P12.04',
    status: 'live',
    hook: 'Score vs. $/task Pareto frontiers, deflation, and closed-to-consumer lag.',
    primaryViews: ['v_gpu_spot_depreciation', 'v_benchmark_catalog', 'analyze:ring1a'],
    featureDir: 'src/features/economics/'
  },
  {
    index: 4,
    slug: '04-timeline',
    href: '/lens/04-timeline',
    title: 'Unified Timeline & Source Archive',
    shortTitle: '04 Timeline',
    ringGroup: '1A',
    ringLabel: 'Ring 1A/All',
    paper: 'All Rings',
    stepId: 'P12.05',
    status: 'live',
    hook: 'Milestones, SHA-verified primary sources, and cross-ring archival citation index.',
    primaryViews: ['v_provider_catalog', 'v_model_coverage_inventory', 'milestones', 'sources'],
    featureDir: 'src/features/timeline/'
  },
  {
    index: 5,
    slug: '05-corpora',
    href: '/lens/05-corpora',
    title: 'Training Data Universe & E1–E5 Ledger',
    shortTitle: '05 Corpora',
    ringGroup: '1B',
    ringLabel: 'Ring 1B',
    paper: 'Paper II',
    stepId: 'P12.06',
    status: 'live',
    hook: 'CORE, Common Crawl attrition, 28-field token budgets, and usage evidence.',
    primaryViews: ['v_corpus_universe', 'v_field_token_budgets', 'v_training_usage_ledger'],
    featureDir: 'src/features/corpora/'
  },
  {
    index: 6,
    slug: '06-macro',
    href: '/lens/06-macro',
    title: 'Infra, SPOFs, Credit & Long-Durée Macro',
    shortTitle: '06 Macro',
    ringGroup: '2 & 3A',
    ringLabel: 'Rings 2 & 3A',
    paper: 'Papers III–IV',
    stepId: 'P12.07',
    status: 'live',
    hook: 'Grid queues, 19-node SPOF DAG, SPV debt, and sovereign headroom.',
    primaryViews: ['v_macro_debt_reconsolidation', 'v_long_duree_ring3_synthesis', 'v_spof_blast_radius'],
    featureDir: 'src/features/macro/'
  },
  {
    index: 7,
    slug: '07-trajectories',
    href: '/lens/07-trajectories',
    title: 'Audits, Security & Preregistered Forecasts',
    shortTitle: '07 Trajectories',
    ringGroup: '4',
    ringLabel: 'Ring 4',
    paper: 'Paper V',
    stepId: 'P12.08',
    status: 'live',
    hook: 'Claim Δ_hype audits, 8-domain security metrics, and Brier-scored forecasts.',
    primaryViews: ['v_forecast_scorecard', 'v_claim_audits', 'v_security_threat_audits'],
    featureDir: 'src/features/trajectories/'
  },
  {
    index: 8,
    slug: '08-robotics',
    href: '/lens/08-robotics',
    title: 'Embodied AI, Robotics & Labor Front',
    shortTitle: '08 Robotics',
    ringGroup: '2B',
    ringLabel: 'Ring 2B',
    paper: 'Paper VI',
    stepId: 'P12.09',
    status: 'live',
    hook: 'IFR scaling, VLA models, TCO breakeven, and 52-SOC dual-front exposure.',
    primaryViews: ['v_robotics_deployments_panel', 'v_occupation_exposure_panel', 'v_dual_front_exposure_summary'],
    featureDir: 'src/features/robotics/'
  },
  {
    index: 9,
    slug: '09-people',
    href: '/lens/09-people',
    title: 'Figures Behind & Power Networks',
    shortTitle: '09 People',
    ringGroup: '3B',
    ringLabel: 'Ring 3B',
    paper: 'Paper VII',
    stepId: 'P12.10',
    status: 'live',
    hook: '59 decision-makers, 117 relationship edges, and 81 stated-vs-revealed stance shifts.',
    primaryViews: ['v_key_figures', 'v_figure_relationships', 'v_figure_stance_shifts'],
    featureDir: 'src/features/people/'
  },
  {
    index: 10,
    slug: '10-cognition',
    href: '/lens/10-cognition',
    title: 'Modular Brains & Cognitive Prosthetics',
    shortTitle: '10 Cognition',
    ringGroup: '3C',
    ringLabel: 'Ring 3C',
    paper: 'Paper VIII',
    stepId: 'P12.11',
    status: 'live',
    hook: '12 neural subsystems, Inverse-Moravec test, human–AI bandwidth, and 18 RCTs.',
    primaryViews: ['v_brain_subsystems', 'v_human_ai_bandwidth', 'v_cognition_inverse_moravec_panel'],
    featureDir: 'src/features/cognition/'
  },
  {
    index: 11,
    slug: '11-evolutionary',
    href: '/lens/11-evolutionary',
    title: 'Neurochemical Drives & Power Equilibria',
    shortTitle: '11 Evolutionary',
    ringGroup: '3D',
    ringLabel: 'Ring 3D',
    paper: 'Paper IX',
    stepId: 'P12.12',
    status: 'live',
    hook: '10 drive circuits, 21 niche-construction cases, and replicator-sanction equilibria.',
    primaryViews: ['v_neuromodulatory_loops', 'v_niche_construction_equilibria', 'v_power_equilibria_panel'],
    featureDir: 'src/features/evolutionary/'
  },
  {
    index: 12,
    slug: '12-software-history',
    href: '/lens/12-software-history',
    title: 'Software Supply & Ownership Erosion',
    shortTitle: '12 Software',
    ringGroup: '2C',
    ringLabel: 'Ring 2C',
    paper: 'Paper X',
    stepId: 'P12.13',
    status: 'live',
    hook: '1,204 supply series, 296-product survival cohort, and cloud revocation ratchets.',
    primaryViews: ['v_software_supply_series', 'v_software_product_cohort', 'v_software_survival_panel'],
    featureDir: 'src/features/software-history/'
  },
  {
    index: 13,
    slug: '13-saas-apocalypse',
    href: '/lens/13-saas-apocalypse',
    title: 'AI-Era SaaS & Post-AI Archetypes',
    shortTitle: '13 SaaS',
    ringGroup: '2D',
    ringLabel: 'Ring 2D',
    paper: 'Paper XI',
    stepId: 'P12.14',
    status: 'live',
    hook: '679 SaaS market rows, micro-SaaS saturation, and 9 scored builder archetypes.',
    primaryViews: ['v_saas_market_panel', 'v_ai_micro_saas_saturation_panel', 'v_saas_equilibrium_panel'],
    featureDir: 'src/features/saas-apocalypse/'
  },
  {
    index: 14,
    slug: '14-synthesis',
    href: '/lens/14-synthesis',
    title: 'Cross-Domain Synthesis Epilogue',
    shortTitle: '14 Synthesis',
    ringGroup: 'X',
    ringLabel: 'Ring X',
    paper: 'Paper XII',
    stepId: 'P12.15',
    status: 'live',
    hook: '10 coupled feedback loops, 119 E1–E5 findings, and joint regime odds.',
    primaryViews: ['v_synthesis_findings', 'v_forecast_scorecard'],
    featureDir: 'src/features/synthesis/'
  },
  {
    index: 15,
    slug: '15-methodology',
    href: '/lens/15-methodology',
    title: 'Research Operations & Telemetry',
    shortTitle: '15 Methodology',
    ringGroup: 'M',
    ringLabel: 'Ring M',
    paper: 'Paper XIII',
    stepId: 'P12.16',
    status: 'live',
    hook: '7-pillar zero-PII crawl, PRISMA, decision, QA, and quota telemetry.',
    primaryViews: ['v_methodology_sessions', 'v_methodology_phase_metrics', 'v_methodology_quality_audits'],
    featureDir: 'src/features/methodology/'
  }
] as const

export const getLensBySlug = (slug: string): LensEntry | undefined => LENSES.find((lens) => lens.slug === slug)

export const getLensesByRingGroup = (ringGroup: RingGroupId): LensEntry[] =>
  LENSES.filter((lens) => lens.ringGroup === ringGroup)

export interface AdjacentLink {
  readonly text: string
  readonly href: string
  readonly subLabel: string
}

export interface GuideEntry {
  readonly href: '/guide'
  readonly title: string
  readonly shortTitle: string
  readonly ringLabel: string
  readonly paper: string
  readonly status: 'live'
  readonly hook: string
}

export interface GuideChapterEntry {
  readonly id: string
  readonly num: string
  readonly shortTitle: string
  readonly title: string
  readonly href: string
  readonly isFlagship: boolean
  readonly lensSlugs: readonly string[]
}

export const GUIDE_ENTRY: GuideEntry = {
  href: '/guide',
  title: 'Executive Guide & Research Synthesis',
  shortTitle: 'Executive Guide',
  ringLabel: 'All Rings',
  paper: '13 Papers',
  status: 'live',
  hook: 'Plain-English 9-chapter synthesis across all 15 lenses: AI bubble forensics, physical walls, brains vs. machines & 2026–2031 builder playbook.'
}

export const GUIDE_CHAPTERS: readonly GuideChapterEntry[] = [
  {
    id: 'ch-01-progress',
    num: '01',
    shortTitle: '01 · AI Progress',
    title: 'How AI Actually Progressed (2017–2026)',
    href: '/guide#ch-01-progress',
    isFlagship: false,
    lensSlugs: ['01-progress', '02-lineage', '03-economics', '04-timeline', '05-corpora']
  },
  {
    id: 'ch-02-physical',
    num: '02',
    shortTitle: '02 · Physical Walls',
    title: 'The Physical Walls',
    href: '/guide#ch-02-physical',
    isFlagship: false,
    lensSlugs: ['06-macro']
  },
  {
    id: 'ch-03-bubble',
    num: '03',
    shortTitle: '03 · Bubble Forensics',
    title: 'Is the AI Industry a Bubble?',
    href: '/guide#ch-03-bubble',
    isFlagship: true,
    lensSlugs: ['06-macro', '07-trajectories', '14-synthesis']
  },
  {
    id: 'ch-04-brains-robotics',
    num: '04',
    shortTitle: '04 · Brains & Robotics',
    title: 'Human Brains vs. Machines & Robotics',
    href: '/guide#ch-04-brains-robotics',
    isFlagship: false,
    lensSlugs: ['08-robotics', '10-cognition']
  },
  {
    id: 'ch-05-people-power',
    num: '05',
    shortTitle: '05 · People & Power',
    title: 'People, Incentives & Power Equilibria',
    href: '/guide#ch-05-people-power',
    isFlagship: false,
    lensSlugs: ['09-people', '11-evolutionary']
  },
  {
    id: 'ch-06-bottlenecks-futures',
    num: '06',
    shortTitle: '06 · Bottlenecks & Futures',
    title: 'Bottlenecks, Breakthroughs & 2027–2040+ Futures',
    href: '/guide#ch-06-bottlenecks-futures',
    isFlagship: false,
    lensSlugs: ['07-trajectories', '14-synthesis']
  },
  {
    id: 'ch-07-software-history',
    num: '07',
    shortTitle: '07 · Software & SaaS',
    title: '75 Years of Software & The SaaS Shakeout',
    href: '/guide#ch-07-software-history',
    isFlagship: false,
    lensSlugs: ['12-software-history', '13-saas-apocalypse']
  },
  {
    id: 'ch-08-builder-playbook',
    num: '08',
    shortTitle: '08 · Builder Playbook',
    title: 'What to Build Today to Peak in 2030–2031',
    href: '/guide#ch-08-builder-playbook',
    isFlagship: true,
    lensSlugs: ['12-software-history', '13-saas-apocalypse', '14-synthesis']
  },
  {
    id: 'ch-09-verification',
    num: '09',
    shortTitle: '09 · Trust & Method',
    title: 'How This Research Was Verified',
    href: '/guide#ch-09-verification',
    isFlagship: false,
    lensSlugs: ['15-methodology', '04-timeline']
  }
] as const

export interface GuideRuEntry {
  readonly href: '/ru/guide'
  readonly title: string
  readonly shortTitle: string
  readonly ringLabel: string
  readonly paper: string
  readonly status: 'live'
  readonly hook: string
}

export interface GuideRuChapterEntry {
  readonly id: string
  readonly number: string
  readonly title: string
  readonly shortTitle: string
  readonly lenses: readonly string[]
  readonly flagship?: boolean
  readonly keywords: string
}

export const GUIDE_RU_ENTRY: GuideRuEntry = {
  href: '/ru/guide',
  title: 'Исполнительный гид и синтез исследований',
  shortTitle: 'Гид (RU)',
  ringLabel: 'Гид · 9 гл.',
  paper: 'Все 13 работ',
  status: 'live',
  hook: 'Понятный русский синтез всех 15 линз: прогресс ИИ, физические ограничения, разбор пузыря и стратегия на 2026→2031 годы.'
}

export const GUIDE_CHAPTERS_RU: readonly GuideRuChapterEntry[] = [
  {
    id: 'ch-1',
    number: '01',
    title: 'Как на самом деле развивался ИИ (2017–2026) — без хайпа',
    shortTitle: 'Прогресс ИИ и данные',
    lenses: ['01', '02', '03', '04', '05'],
    keywords: 'прогресс ии масштабирование eci стоимость токенов дефляция данные stackoverflow слоп scaling laws'
  },
  {
    id: 'ch-2',
    number: '02',
    title: 'Физические стены',
    shortTitle: 'Физические стены',
    lenses: ['06'],
    keywords: 'электричество электросети очереди дата-центры spof asml tsmc редкоземельные китай чипы grid'
  },
  {
    id: 'ch-3',
    number: '03',
    title: 'Главный вопрос: ИИ — это пузырь? Когда и как он может лопнуть?',
    shortTitle: 'Разбор пузыря',
    lenses: ['06', '07', '14'],
    flagship: true,
    keywords:
      'пузырь крах capex gdp shiller cape gpu амортизация аренда spv частный кредит 2001 2008 sipri оборона трипвайры bubble'
  },
  {
    id: 'ch-4',
    number: '04',
    title: 'Человеческий мозг против машин (почему ИИ пишет код, но путается в белье)',
    shortTitle: 'Мозг и робототехника',
    lenses: ['08', '10'],
    keywords:
      'обратный закон моравека мозг пропускная способность когнитивная разгрузка rct роботы гуманоиды optimus ifr'
  },
  {
    id: 'ch-5',
    number: '05',
    title: 'Люди, стимулы и равновесия власти',
    shortTitle: 'Люди и власть',
    lenses: ['09', '11'],
    keywords: 'лидеры основатели граф связей смена позиций эволюционные стимулы голдватер power equilibria'
  },
  {
    id: 'ch-6',
    number: '06',
    title: 'Самые жёсткие блокеры, возможные прорывы и сценарии 2027–2040+',
    shortTitle: 'Блокеры и будущее',
    lenses: ['07', '14'],
    keywords: '13 блокеров безопасность prompt injection режимы 2030 2040 прогнозы brier futures'
  },
  {
    id: 'ch-7',
    number: '07',
    title: '75 лет истории софта и встряска рынка SaaS в эпоху ИИ',
    shortTitle: 'История ПО и SaaS',
    lenses: ['12', '13'],
    keywords: 'выживаемость софта владение drm законы долгожительства saas ndr cac насыщение micro-saas'
  },
  {
    id: 'ch-8',
    number: '08',
    title: 'Что строить сегодня, чтобы выйти на пик через 4–5 лет (2026 → 2030/2031)',
    shortTitle: 'Стратегия 2026–2031',
    lenses: ['12', '13', '14'],
    flagship: true,
    keywords: 'стартап продукт стратегия архетипы рвы обертки build avoid 2030 playbook'
  },
  {
    id: 'ch-9',
    number: '09',
    title: 'Как мы проверяли это исследование (доверие и метод)',
    shortTitle: 'Доверие и метод',
    lenses: ['15'],
    keywords: 'fair конвейер zero-pii prisma sha-256 аудит контрдоказательства метод'
  }
] as const

export const getAdjacentLenses = (href: string): { readonly prev: AdjacentLink; readonly next: AdjacentLink } => {
  if (href === '/') {
    const first = LENSES[0]
    const last = LENSES[LENSES.length - 1]
    return {
      prev: {
        text: last ? last.shortTitle : '15 Methodology',
        href: last ? last.href : '/lens/15-methodology',
        subLabel: last ? last.paper : 'Paper XIII'
      },
      next: {
        text: first ? first.shortTitle : '01 Progress',
        href: first ? first.href : '/lens/01-progress',
        subLabel: first ? first.paper : 'Paper I'
      }
    }
  }

  if (href === '/guide' || href === '/ru/guide') {
    const first = LENSES[0]
    return {
      prev: {
        text: OVERVIEW_ENTRY.shortTitle,
        href: OVERVIEW_ENTRY.href,
        subLabel: OVERVIEW_ENTRY.ringLabel
      },
      next: {
        text: first ? first.shortTitle : '01 Progress',
        href: first ? first.href : '/lens/01-progress',
        subLabel: first ? first.paper : 'Paper I'
      }
    }
  }

  const idx = LENSES.findIndex((lens) => lens.href === href)
  const prevLens = idx > 0 ? LENSES[idx - 1] : undefined
  const nextLens = idx >= 0 && idx < LENSES.length - 1 ? LENSES[idx + 1] : undefined

  return {
    prev: prevLens
      ? { text: prevLens.shortTitle, href: prevLens.href, subLabel: prevLens.paper }
      : { text: OVERVIEW_ENTRY.shortTitle, href: OVERVIEW_ENTRY.href, subLabel: OVERVIEW_ENTRY.ringLabel },
    next: nextLens
      ? { text: nextLens.shortTitle, href: nextLens.href, subLabel: nextLens.paper }
      : { text: OVERVIEW_ENTRY.shortTitle, href: OVERVIEW_ENTRY.href, subLabel: OVERVIEW_ENTRY.ringLabel }
  }
}
