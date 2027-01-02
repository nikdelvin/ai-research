export interface ChromeMessages {
  readonly topbar: {
    readonly openNavAria: string
    readonly toggleRailAria: string
    readonly drawerToggleAria: string
    readonly primaryNavAria: string
    readonly navOverview: string
    readonly navGuide: string
    readonly navLenses: string
    readonly navPapers: string
    readonly railLensesTab: string
    readonly railPapersTab: string
    readonly railPapersHint: string
    readonly railExportsLabel: string
    readonly statsSummary: string
    readonly languageSwitcherAria: string
    readonly switchTo: string
    readonly fallbackTooltip: string
    readonly jumpLabel: string
    readonly jumpAria: string
  }
  readonly guide: {
    readonly chapterLabel: string
    readonly flagshipBadge: string
    readonly kpiHeading: string
    readonly commonMyth: string
    readonly empiricalReality: string
    readonly steelmanBadge: string
    readonly counterEvidenceTitle: string
    readonly exploreRawData: string
  }
}

export interface GuideTocEntryMessage {
  readonly id: string
  readonly num: string
  readonly shortTitle: string
  readonly title: string
  readonly isFlagship: boolean
  readonly lensSlugs: readonly string[]
  readonly keywords?: string
}

export interface ProgressChartMessages {
  readonly title: string
  readonly subtitle: string
  readonly ariaLabel: string
  readonly sourceBadge: string
  readonly frontierName: string
  readonly allHostName: string
  readonly majorName: string
  readonly eciAxisName: string
  readonly priceAxisName: string
  readonly tokenUnit: string
}

export interface BubbleChartMessages {
  readonly switchHint: string
  readonly cliometricsTab: string
  readonly hyperscalersTab: string
  readonly cliometricsTitle: string
  readonly cliometricsSubtitle: string
  readonly cliometricsAria: string
  readonly hyperscalersTitle: string
  readonly hyperscalersSubtitle: string
  readonly hyperscalersAria: string
  readonly sourceBadge: string
  readonly pastCyclesLegend: string
  readonly ongoingLegend: string
  readonly ongoingLabel: string
  readonly xAxisUsefulLife: string
  readonly yAxisCapexGdp: string
  readonly yAxisBillions: string
  readonly usdBillionsSeries: string
  readonly tbdOngoing: string
  readonly notAvailable: string
  readonly unresolved: string
  readonly yearsUnit: string
  readonly gdpUnit: string
  readonly tooltipUsefulLife: string
  readonly tooltipPeakCapex: string
  readonly tooltipDrawdown: string
  readonly tooltipCape: string
  readonly tooltipMacroLag: string
  readonly hyperscalerCategories: readonly string[]
  readonly cycles: Readonly<Record<string, string>>
}

export interface MoravecChartMessages {
  readonly title: string
  readonly subtitle: string
  readonly ariaLabel: string
  readonly sourceBadge: string
  readonly physicalLegend: string
  readonly symbolicLegend: string
  readonly xAxisAge: string
  readonly yHumanDominant: string
  readonly yAiDominant: string
  readonly yMixed: string
  readonly millionYearsSuffix: string
  readonly thousandYearsSuffix: string
  readonly yearsUnit: string
  readonly axisTick10k: string
  readonly axisTick100k: string
  readonly axisTick1m: string
  readonly axisTick10m: string
  readonly axisTick100m: string
  readonly axisTick1b: string
  readonly statusHuman: string
  readonly statusAi: string
  readonly statusMixed: string
  readonly tooltipAge: string
  readonly tooltipStatus: string
  readonly tooltipRatio: string
  readonly subsystems: Readonly<Record<string, string>>
}

export interface RegimesChartMessages {
  readonly title: string
  readonly subtitle: string
  readonly ariaLabel: string
  readonly sourceBadge: string
  readonly legend2030: string
  readonly legend2040: string
  readonly whisker2030: string
  readonly whisker2040: string
  readonly tooltip2030: string
  readonly tooltip2040: string
  readonly regimeLabels: Readonly<Record<string, string>>
}

export interface ArchetypesChartMessages {
  readonly switchHint: string
  readonly tradeoffTab: string
  readonly pillarsTab: string
  readonly tradeoffTitle: string
  readonly tradeoffSubtitle: string
  readonly tradeoffAria: string
  readonly pillarsTitle: string
  readonly pillarsSubtitle: string
  readonly pillarsAria: string
  readonly sourceBadge: string
  readonly viableLegend: string
  readonly controlLegend: string
  readonly controlPointLabel: string
  readonly xAxisOwnership: string
  readonly yAxisMoat: string
  readonly seriesCodeInsulation: string
  readonly seriesNonCodeMoat: string
  readonly seriesOwnership: string
  readonly seriesDistribution: string
  readonly tooltipNonCodeMoat: string
  readonly tooltipOwnership: string
  readonly tooltipCodeInsulation: string
  readonly tooltipDistribution: string
  readonly tooltipHorizon: string
  readonly tooltipAnalogs: string
  readonly archetypes: Readonly<Record<string, string>>
}

export interface GuideKpiBlockItem {
  readonly label: string
  readonly value: string
  readonly caption: string
  readonly tag: string
  readonly accent: 'primary' | 'accent' | 'warning' | 'error' | 'secondary' | 'info'
}

export interface GuideMythRealityBlockItem {
  readonly myth: string
  readonly reality: string
  readonly proofLabel?: string
  readonly proofHref?: string
}

export interface GuideCounterBlockItem {
  readonly headline: string
  readonly detail: string
}

export interface GuideExploreBlockItem {
  readonly label: string
  readonly href: string
  readonly description: string
}

export interface GuideChecklistColumn {
  readonly badge: string
  readonly tone: 'success' | 'error'
  readonly items: readonly string[]
}

export type GuideBlock =
  | {
      readonly kind: 'prose'
      readonly paragraphs: readonly string[]
    }
  | {
      readonly kind: 'ordered_list'
      readonly items: readonly string[]
    }
  | {
      readonly kind: 'subheading'
      readonly text: string
    }
  | {
      readonly kind: 'kpi'
      readonly heading?: string
      readonly items: readonly GuideKpiBlockItem[]
    }
  | {
      readonly kind: 'chart'
      readonly chartId: 'progress' | 'bubble' | 'moravec' | 'regimes' | 'archetypes'
      readonly hydration: 'load' | 'visible'
    }
  | {
      readonly kind: 'myth_reality'
      readonly items: readonly GuideMythRealityBlockItem[]
    }
  | {
      readonly kind: 'counter_evidence'
      readonly title?: string
      readonly items: readonly GuideCounterBlockItem[]
    }
  | {
      readonly kind: 'explore'
      readonly links: readonly GuideExploreBlockItem[]
    }
  | {
      readonly kind: 'data_table'
      readonly tableId: 'chokepoints' | 'tripwires' | 'blockers' | 'archetypes' | 'unlocks'
      readonly title?: string
      readonly titleAccent?: 'muted' | 'warning' | 'primary'
      readonly headers: readonly string[]
      readonly controlBadge?: string
    }
  | {
      readonly kind: 'pop_neuro_grid'
      readonly title: string
    }
  | {
      readonly kind: 'checklist_grid'
      readonly columns: readonly GuideChecklistColumn[]
    }
  | {
      readonly kind: 'callout'
      readonly tone: 'info' | 'warning'
      readonly text: string
    }

export interface GuideChapterMessage {
  readonly id: string
  readonly num: string
  readonly title: string
  readonly kicker: string
  readonly isFlagship: boolean
  readonly lenses: readonly string[]
  readonly blocks: readonly GuideBlock[]
}

export interface GuideChokepointTranslation {
  readonly node: string
  readonly ownerRegion: string
  readonly shareLabel: string
  readonly leadTime: string
  readonly chinaStatus: string
}

export interface GuideArchetypeTranslation {
  readonly shortName: string
  readonly risk: string
}

export interface GuideMessages {
  readonly meta: {
    readonly pageTitle: string
    readonly description: string
    readonly ringLabel: string
    readonly activeTitle: string
    readonly articleAriaLabel: string
    readonly entryTitle: string
    readonly entryShortTitle: string
    readonly entryHook: string
    readonly searchMetaOverview: string
    readonly searchChapterPrefix: string
    readonly searchFlagshipTag: string
    readonly searchLensesPrefix: string
    readonly tocEntries: readonly GuideTocEntryMessage[]
  }
  readonly hero: {
    readonly badgeMain: string
    readonly badgeScope: string
    readonly badgeReadTime: string
    readonly h1: string
    readonly lead: string
    readonly stats: readonly {
      readonly label: string
      readonly value: string
      readonly accent: 'primary' | 'accent' | 'secondary' | 'warning'
    }[]
    readonly noticeLabel: string
    readonly noticeBody: string
  }
  readonly toc: {
    readonly mobileJump: string
    readonly mobileReadPct: string
    readonly mobileAria: string
    readonly desktopAria: string
    readonly chaptersHeading: string
    readonly minutesUnit: string
    readonly progressLabel: string
    readonly progressAria: string
    readonly outlineAria: string
    readonly flagshipShort: string
    readonly flagshipDesktop: string
    readonly footerHint: string
  }
  readonly charts: {
    readonly progress: ProgressChartMessages
    readonly bubble: BubbleChartMessages
    readonly moravec: MoravecChartMessages
    readonly regimes: RegimesChartMessages
    readonly archetypes: ArchetypesChartMessages
  }
  readonly entities: {
    readonly chokepoints: readonly GuideChokepointTranslation[]
    readonly tripwires: Readonly<Record<string, string>>
    readonly unlocks: Readonly<Record<string, string>>
    readonly archetypes: Readonly<Record<string, GuideArchetypeTranslation>>
  }
  readonly chapters: readonly GuideChapterMessage[]
}
