import { HudChart } from '@components/HudChart'
import type { SaasApocalypsePayload } from '@data/builders/saas-apocalypse'
import type { CsvPrimitive } from '@lib/csv-export'
import type { EChartsOption } from 'echarts'
import { useEffect, useMemo, useState } from 'react'
import {
  COHORT_COLORS,
  COHORT_LABELS,
  COHORT_ORDER,
  computeAttentionCongestionCac,
  computeCesValueShare,
  NDR_STATUS_LABELS,
  normalizeWeights,
  round,
  runSimplexWeightSweep,
  scoreArchetypesWithWeights,
  unpackAnnualPanel,
  unpackArchetypes,
  unpackCohortIndexes,
  unpackIssuers,
  unpackPricingPivots,
  unpackSaturationSeriesList
} from './saas-apocalypse-engine'
import {
  ARCH_HERO_MODES,
  type ArchetypeSelectDetail,
  type ArchHeroMode,
  dispatchSaasArchetypeSelect,
  dispatchSaasIssuerSelect,
  dispatchSaasSectionChange,
  type IssuerSelectDetail,
  PAN_HERO_MODES,
  type PanHeroMode,
  PIV_HERO_MODES,
  type PivHeroMode,
  readBoolParam,
  readFreeTextParam,
  readNumParam,
  readUrlParam,
  SAAS_ARCHETYPE_EVENT,
  SAAS_ISSUER_EVENT,
  SAAS_SATURATION_EVENT,
  SAAS_SECTIONS,
  SAT_HERO_MODES,
  type SaasSection,
  type SatHeroMode,
  type SaturationSelectDetail,
  writeUrlParam
} from './url-state'

interface SaasApocalypseHeroDeckProps {
  readonly data: SaasApocalypsePayload
}

const SECTION_TABS: readonly { readonly id: SaasSection; readonly label: string }[] = [
  { id: 'panel', label: 'Panel (679)' },
  { id: 'pivots', label: 'Pivots (13)' },
  { id: 'saturation', label: 'Saturation (456)' },
  { id: 'archetypes', label: 'Archetypes (9)' }
]

const PAN_LABELS: Readonly<Record<PanHeroMode, string>> = {
  ev_scatter: 'EV/NTM vs Rule-of-40',
  ndr: 'Exact NDR Gap',
  cac: 'GAAP CAC Inflation',
  ols_did: 'CR1 OLS & DiD'
}

const PIV_LABELS: Readonly<Record<PivHeroMode, string>> = {
  timeline: 'Pivot Timeline (13)',
  bvp: 'BVP-EMCLOUD Shocks',
  quarterly: '2026 10-Q Bridge',
  ndr_attrition: 'NDR Attrition'
}

const SAT_LABELS: Readonly<Record<SatHeroMode, string>> = {
  series: 'Single-Metric Series',
  ces: 'CES Value Share',
  congestion: 'CAC Congestion',
  tiers: 'Price-Tier Cliff'
}

const ARCH_LABELS: Readonly<Record<ArchHeroMode, string>> = {
  scores: 'Weighted Ranking',
  smaa: 'SMAA Simplex (969)',
  radar: '4-Axis Radar',
  analogs: 'Analog Survival'
}

export const SaasApocalypseHeroDeck = ({ data }: SaasApocalypseHeroDeckProps) => {
  const [section, setSection] = useState<SaasSection>('panel')
  const [panHero, setPanHero] = useState<PanHeroMode>('ev_scatter')
  const [pivHero, setPivHero] = useState<PivHeroMode>('bvp')
  const [satHero, setSatHero] = useState<SatHeroMode>('ces')
  const [archHero, setArchHero] = useState<ArchHeroMode>('scores')
  const [exPltr, setExPltr] = useState(true)
  const [weights, setWeights] = useState<readonly [number, number, number, number]>([0.25, 0.25, 0.25, 0.25])
  const [selectedArchId, setSelectedArchId] = useState('arch-embedded-transaction-rail')
  const [selectedMetric, setSelectedMetric] = useState('github_topic_llm_repos_created_annual')
  const [cesAlpha, setCesAlpha] = useState(0.5)
  const [cesSigma, setCesSigma] = useState(0.5)
  const [cesRatio, setCesRatio] = useState(681.8)
  const [entryCostRatio, setEntryCostRatio] = useState(0.01)
  const [eta, setEta] = useState(0.15)
  const [zeroClick, setZeroClick] = useState(0.58)

  useEffect(() => {
    const sync = (): void => {
      const p = new URLSearchParams(window.location.search)
      setSection(readUrlParam(p, 'section', SAAS_SECTIONS, 'panel'))
      setPanHero(readUrlParam(p, 'panHero', PAN_HERO_MODES, 'ev_scatter'))
      setPivHero(readUrlParam(p, 'pivHero', PIV_HERO_MODES, 'bvp'))
      setSatHero(readUrlParam(p, 'satHero', SAT_HERO_MODES, 'ces'))
      setArchHero(readUrlParam(p, 'archHero', ARCH_HERO_MODES, 'scores'))
      setExPltr(readBoolParam(p, 'exPltr', true))
      setSelectedMetric(readFreeTextParam(p, 'metric', 'github_topic_llm_repos_created_annual'))
      setSelectedArchId(readFreeTextParam(p, 'archetypeId', 'arch-embedded-transaction-rail'))
      setCesAlpha(readNumParam(p, 'cesAlpha', 0.5, 0.1, 0.9))
      setCesSigma(readNumParam(p, 'cesSigma', 0.5, 0.15, 1.8))
      setCesRatio(readNumParam(p, 'cesRatio', 681.8, 1, 1000))
      setEntryCostRatio(0.01)
      setEta(readNumParam(p, 'eta', 0.15, 0.05, 0.4))
      setZeroClick(readNumParam(p, 'zeroClick', 0.58, 0, 0.9))
      const wc = readNumParam(p, 'wCode', 0.25, 0, 1)
      const wm = readNumParam(p, 'wMoat', 0.25, 0, 1)
      const wo = readNumParam(p, 'wOwn', 0.25, 0, 1)
      const wd = readNumParam(p, 'wDist', 0.25, 0, 1)
      setWeights(normalizeWeights([wc, wm, wo, wd]))
    }

    const onIssuer = (e: Event): void => {
      const d = (e as CustomEvent<IssuerSelectDetail>).detail
      if (d?.exPltr !== undefined) setExPltr(d.exPltr)
    }
    const onSat = (e: Event): void => {
      const d = (e as CustomEvent<SaturationSelectDetail>).detail
      if (!d) return
      if (d.metric) setSelectedMetric(d.metric)
      if (d.cesAlpha !== undefined) setCesAlpha(d.cesAlpha)
      if (d.cesSigma !== undefined) setCesSigma(d.cesSigma)
      if (d.cesRatio !== undefined) setCesRatio(d.cesRatio)
      if (d.entryCostRatio !== undefined) setEntryCostRatio(d.entryCostRatio)
      if (d.eta !== undefined) setEta(d.eta)
      if (d.zeroClick !== undefined) setZeroClick(d.zeroClick)
    }
    const onArch = (e: Event): void => {
      const d = (e as CustomEvent<ArchetypeSelectDetail>).detail
      if (!d) return
      if (d.archetypeId) setSelectedArchId(d.archetypeId)
      if (d.weights) setWeights(normalizeWeights(d.weights))
    }

    sync()
    document.addEventListener('astro:page-load', sync)
    window.addEventListener(SAAS_ISSUER_EVENT, onIssuer)
    window.addEventListener(SAAS_SATURATION_EVENT, onSat)
    window.addEventListener(SAAS_ARCHETYPE_EVENT, onArch)
    return () => {
      document.removeEventListener('astro:page-load', sync)
      window.removeEventListener(SAAS_ISSUER_EVENT, onIssuer)
      window.removeEventListener(SAAS_SATURATION_EVENT, onSat)
      window.removeEventListener(SAAS_ARCHETYPE_EVENT, onArch)
    }
  }, [])

  const issuers = useMemo(() => unpackIssuers(data.issuers, data.dicts), [data])
  const annual = useMemo(() => unpackAnnualPanel(data.annualPanel, issuers, data.dicts), [data, issuers])
  const indexes = useMemo(() => unpackCohortIndexes(data.cohortIndexes, data.dicts), [data])
  const pivots = useMemo(() => unpackPricingPivots(data.pricingPivots, data.dicts), [data])
  const satSeriesList = useMemo(() => unpackSaturationSeriesList(data.saturationSeries, data.dicts), [data])
  const archetypes = useMemo(() => unpackArchetypes(data.archetypes, data.dicts), [data])
  const smaa = useMemo(() => runSimplexWeightSweep(archetypes, 0.05, 0.05), [archetypes])
  const scored = useMemo(() => scoreArchetypesWithWeights(archetypes, weights), [archetypes, weights])

  const changeSection = (next: SaasSection): void => {
    setSection(next)
    writeUrlParam('section', next, 'panel')
    dispatchSaasSectionChange(next)
  }

  const toggleExPltr = (): void => {
    const next = !exPltr
    setExPltr(next)
    writeUrlParam('exPltr', next ? '1' : '0', '1')
    dispatchSaasIssuerSelect({ exPltr: next })
  }

  const chartConfig = useMemo((): {
    title: string
    subtitle: string
    sourceBadge: string
    option: EChartsOption
    csvRows: Record<string, CsvPrimitive>[]
    csvFilename: string
  } => {
    if (section === 'panel') {
      if (panHero === 'ev_scatter') {
        const pts = annual.filter(
          (r) =>
            r.era_class === 'ai_era' &&
            r.ev_multiple_forward_ntm !== null &&
            r.rule_of_40_pct !== null &&
            (!exPltr || r.is_pltr_outcome_outlier === 0)
        )
        const series = COHORT_ORDER.filter((c) => !exPltr || c !== 'outcome_based').map((cohort) => ({
          name: COHORT_LABELS[cohort] ?? cohort,
          type: 'scatter' as const,
          symbolSize: (val: number[]) => (val[3] === 1 ? 14 : 9),
          itemStyle: { color: COHORT_COLORS[cohort] ?? '#94a3b8', opacity: 0.88 },
          data: pts
            .filter((r) => r.pricing_model_type === cohort)
            .map((r) => ({
              value: [
                r.rule_of_40_pct ?? 0,
                r.ev_multiple_forward_ntm ?? 0,
                r.yoy_growth_pct ?? 0,
                r.is_pltr_outcome_outlier
              ],
              name: `${r.ticker_or_cohort} (${r.period})`,
              orgId: r.org_id
            }))
        }))
        return {
          title: `AI-Era Forward EV/NTM vs Rule-of-40 (${exPltr ? 'ex_PLTR' : 'incl. PLTR'})`,
          subtitle: 'Conditional scatter excludes 7 trailing_ltm rows and isolates PLTR outlier.',
          sourceBadge: 'v_saas_equilibrium_panel',
          csvFilename: 'lens13-ev-ntm-scatter.csv',
          csvRows: pts.map((r) => ({
            ticker: r.ticker_or_cohort,
            period: r.period,
            pricing_model: r.pricing_model_type,
            rule_of_40_pct: r.rule_of_40_pct,
            ev_forward_ntm: r.ev_multiple_forward_ntm
          })),
          option: {
            tooltip: {
              trigger: 'item',
              formatter: (p: unknown) => {
                const item = p as { name?: string; seriesName?: string; value?: number[] }
                const v = item.value ?? []
                return `${item.name ?? ''}<br/>${item.seriesName ?? ''}<br/>R40: ${v[0] ?? '—'}% · EV/NTM: ${v[1] ?? '—'}× · YoY: ${v[2] ?? '—'}%`
              }
            },
            legend: { top: 2, type: 'scroll' },
            grid: { left: 50, right: 24, top: 52, bottom: 40 },
            xAxis: { type: 'value', name: 'Rule of 40 (%)', nameLocation: 'middle', nameGap: 24 },
            yAxis: { type: 'value', name: 'Forward EV/NTM (×)' },
            series
          }
        }
      }
      if (panHero === 'ndr') {
        const rows = annual.filter((r) => r.era_class === 'ai_era' && r.ndr_exact_disclosed_pct !== null)
        const seat = rows.filter((r) => r.pricing_cohort_binary === 'per_seat')
        const nonSeat = rows.filter((r) => r.pricing_cohort_binary !== 'per_seat')
        return {
          title: 'AI-Era Exact Disclosed 10-K NDR (n=42)',
          subtitle: 'Per-seat median 101.0% vs non-seat 115.0% (MW-U p=0.0013).',
          sourceBadge: 'v_saas_equilibrium_panel',
          csvFilename: 'lens13-exact-ndr.csv',
          csvRows: rows.map((r) => ({
            ticker: r.ticker_or_cohort,
            period: r.period,
            cohort: r.pricing_cohort_binary,
            ndr_exact_pct: r.ndr_exact_disclosed_pct
          })),
          option: {
            tooltip: { trigger: 'item' },
            legend: { top: 2, type: 'scroll' },
            grid: { left: 50, right: 24, top: 52, bottom: 34 },
            xAxis: { type: 'category', data: ['Per-Seat (n=17)', 'Non-Seat (n=25)'] },
            yAxis: { type: 'value', name: 'Exact NDR (%)', min: 85, max: 135 },
            series: [
              {
                name: 'Exact NDR >= 100%',
                type: 'scatter',
                symbolSize: 10,
                itemStyle: { color: '#22d3ee' },
                data: [
                  ...seat
                    .filter((r) => (r.ndr_exact_disclosed_pct ?? 0) >= 100)
                    .map((r) => ({ value: [0, r.ndr_exact_disclosed_pct], name: `${r.ticker_or_cohort} ${r.period}` })),
                  ...nonSeat
                    .filter((r) => (r.ndr_exact_disclosed_pct ?? 0) >= 100)
                    .map((r) => ({ value: [1, r.ndr_exact_disclosed_pct], name: `${r.ticker_or_cohort} ${r.period}` }))
                ]
              },
              {
                name: 'Sub-100% Contraction',
                type: 'scatter',
                symbolSize: 12,
                itemStyle: { color: '#fb7185' },
                data: seat
                  .filter((r) => (r.ndr_exact_disclosed_pct ?? 0) < 100)
                  .map((r) => ({ value: [0, r.ndr_exact_disclosed_pct], name: `${r.ticker_or_cohort} ${r.period}` })),
                markLine: {
                  silent: true,
                  lineStyle: { color: '#fb7185', type: 'dashed' },
                  data: [{ yAxis: 100, name: '100% Neutral' }]
                }
              }
            ]
          }
        }
      }
      if (panHero === 'cac') {
        const bin = data.analysis.cohortEraSummaries.binaryExPltr
        const four = data.analysis.cohortEraSummaries.fourWay.filter((c) => c.cohort !== 'outcome_based')
        const cats = ['Per-Seat (ex_PLTR)', 'Non-Seat (ex_PLTR)', 'Hybrid', 'Usage']
        const preVals = [
          bin.find((c) => c.cohort === 'per_seat' && c.era === 'pre_ai')?.cacGaapMedian ?? 0,
          bin.find((c) => c.cohort !== 'per_seat' && c.era === 'pre_ai')?.cacGaapMedian ?? 0,
          four.find((c) => c.cohort === 'hybrid_seat_usage' && c.era === 'pre_ai')?.cacGaapMedian ?? 0,
          four.find((c) => c.cohort === 'usage_consumption' && c.era === 'pre_ai')?.cacGaapMedian ?? 0
        ]
        const aiVals = [
          bin.find((c) => c.cohort === 'per_seat' && c.era === 'ai_era')?.cacGaapMedian ?? 0,
          bin.find((c) => c.cohort !== 'per_seat' && c.era === 'ai_era')?.cacGaapMedian ?? 0,
          four.find((c) => c.cohort === 'hybrid_seat_usage' && c.era === 'ai_era')?.cacGaapMedian ?? 0,
          four.find((c) => c.cohort === 'usage_consumption' && c.era === 'ai_era')?.cacGaapMedian ?? 0
        ]
        return {
          title: 'GAAP-Implied CAC Payback Inflation (Pre-AI vs AI Era)',
          subtitle: 'Market-wide jump (+39% to +63%) with no AI-era seat gap (p=0.74).',
          sourceBadge: 'analyze:saas-apocalypse',
          csvFilename: 'lens13-cac-inflation.csv',
          csvRows: cats.map((cohort, idx) => ({
            cohort,
            pre_ai_months: preVals[idx] ?? null,
            ai_era_months: aiVals[idx] ?? null
          })),
          option: {
            tooltip: { trigger: 'axis' },
            legend: { top: 2, type: 'scroll' },
            grid: { left: 50, right: 24, top: 52, bottom: 34 },
            xAxis: { type: 'category', data: cats },
            yAxis: { type: 'value', name: 'Months Payback' },
            series: [
              { name: 'Pre-AI (2019–2022)', type: 'bar', itemStyle: { color: '#94a3b8' }, data: preVals },
              { name: 'AI Era (2023–2026)', type: 'bar', itemStyle: { color: '#fbbf24' }, data: aiVals }
            ]
          }
        }
      }
      const models = [
        {
          label: 'Pre-AI (no FE)',
          c: data.analysis.clusteredOlsModels.preAiExPltrNoYearFe.coefficients.find((x) => x.name === 'is_per_seat')
        },
        {
          label: 'AI Era (no FE)',
          c: data.analysis.clusteredOlsModels.aiEraExPltrNoYearFe.coefficients.find((x) => x.name === 'is_per_seat')
        },
        {
          label: 'AI Era (+Year FE)',
          c: data.analysis.clusteredOlsModels.aiEraExPltrWithYearFe.coefficients.find((x) => x.name === 'is_per_seat')
        },
        {
          label: 'Pooled DiD (seat×AI)',
          c: data.analysis.clusteredOlsModels.pooledDidExPltr.coefficients.find((x) => x.name === 'seat_x_ai_era')
        }
      ]
      return {
        title: 'CR1 Issuer-Clustered OLS Per-Seat Coefficients (ln EV/NTM)',
        subtitle: '95% CI bars ex_PLTR show zero pre-AI discount vs -25.2% AI-era.',
        sourceBadge: 'analyze:saas-apocalypse',
        csvFilename: 'lens13-ols-forest.csv',
        csvRows: models.map((m) => ({
          model: m.label,
          estimate: m.c?.estimate ?? null,
          se_cluster: m.c?.seCluster ?? null,
          p_normal: m.c?.pValueNormal ?? null
        })),
        option: {
          tooltip: { trigger: 'axis' },
          grid: { left: 135, right: 32, top: 28, bottom: 42 },
          xAxis: {
            type: 'value',
            name: 'log EV/NTM β (±1.96 SE)',
            nameLocation: 'middle',
            nameGap: 24,
            min: -0.95,
            max: 0.55
          },
          yAxis: { type: 'category', data: models.map((m) => m.label) },
          series: [
            {
              name: 'Point Estimate',
              type: 'scatter',
              symbolSize: 12,
              itemStyle: { color: '#22d3ee' },
              data: models.map((m) => m.c?.estimate ?? 0),
              markLine: {
                silent: true,
                lineStyle: { color: '#fb7185', type: 'dashed' },
                data: [{ xAxis: 0 }]
              }
            },
            {
              name: '95% CI',
              type: 'custom',
              renderItem: (_params, api) => {
                const y = api.coord([0, api.value(0)])[1] ?? 0
                const lo = api.coord([api.value(1), api.value(0)])[0] ?? 0
                const hi = api.coord([api.value(2), api.value(0)])[0] ?? 0
                return {
                  type: 'line',
                  shape: { x1: lo, y1: y, x2: hi, y2: y },
                  style: { stroke: '#a78bfa', lineWidth: 2 }
                }
              },
              data: models.map((m, idx) => {
                const est = m.c?.estimate ?? 0
                const se = m.c?.seCluster ?? 0
                return [idx, round(est - 1.96 * se, 4), round(est + 1.96 * se, 4)]
              })
            }
          ]
        }
      }
    }

    if (section === 'pivots') {
      if (pivHero === 'bvp') {
        const bvp = indexes.filter((i) => i.ticker_or_cohort === 'BVP-EMCLOUD' && i.ev_ntm_revenue_multiple !== null)
        return {
          title: 'BVP-EMCLOUD Two-Shock EV/NTM Trajectory (2021–2026)',
          subtitle: 'ZIRP peak 14.13× fell pre-ChatGPT to 3.97×, then AI trough 3.37×.',
          sourceBadge: 'v_saas_benchmarks_and_pivots',
          csvFilename: 'lens13-bvp-emcloud.csv',
          csvRows: bvp.map((b) => ({
            period: b.period,
            ev_ntm: b.ev_ntm_revenue_multiple,
            notes: b.ai_pricing_shift_notes
          })),
          option: {
            tooltip: { trigger: 'axis' },
            grid: { left: 48, right: 24, top: 28, bottom: 32 },
            xAxis: { type: 'category', data: bvp.map((b) => b.period) },
            yAxis: { type: 'value', name: 'EV / NTM (×)' },
            series: [
              {
                name: 'BVP-EMCLOUD EV/NTM',
                type: 'line',
                smooth: false,
                symbolSize: 8,
                lineStyle: { color: '#fbbf24', width: 2 },
                itemStyle: { color: '#fbbf24' },
                areaStyle: { color: 'rgba(251, 191, 36, 0.08)' },
                data: bvp.map((b) => b.ev_ntm_revenue_multiple)
              }
            ]
          }
        }
      }
      if (pivHero === 'timeline') {
        const sorted = [...pivots].sort((a, b) => a.period.localeCompare(b.period))
        return {
          title: 'AI Pricing Pivot Timeline (13 Cases, 2022–2026)',
          subtitle: 'Includes C3.ai FY23 cautionary control alongside Agentforce and Fin.',
          sourceBadge: 'v_saas_benchmarks_and_pivots',
          csvFilename: 'lens13-pricing-pivots.csv',
          csvRows: sorted.map((p) => ({
            period: p.period,
            ticker: p.ticker_or_cohort,
            pricing_model: p.pricing_model_type,
            notes: p.ai_pricing_shift_notes
          })),
          option: {
            tooltip: {
              trigger: 'item',
              formatter: (p: unknown) => {
                const it = p as { data?: { title?: string; note?: string } }
                return `${it.data?.title ?? ''}<br/>${(it.data?.note ?? '').slice(0, 110)}`
              }
            },
            grid: { left: 100, right: 24, top: 24, bottom: 32 },
            xAxis: { type: 'category', data: sorted.map((p) => `${p.period} ${p.ticker_or_cohort}`) },
            yAxis: { type: 'category', data: COHORT_ORDER.map((c) => COHORT_LABELS[c] ?? c) },
            series: [
              {
                type: 'scatter',
                symbolSize: 13,
                data: sorted.map((p, idx) => ({
                  value: [
                    idx,
                    Math.max(0, COHORT_ORDER.indexOf(p.pricing_model_type as (typeof COHORT_ORDER)[number]))
                  ],
                  title: `${p.ticker_or_cohort} (${p.period})`,
                  note: p.ai_pricing_shift_notes ?? '',
                  itemStyle: { color: COHORT_COLORS[p.pricing_model_type] ?? '#22d3ee' }
                }))
              }
            ]
          }
        }
      }
      if (pivHero === 'quarterly') {
        const qb = data.analysis.quarterlyBridge2026.filter((q) => !exPltr || q.pricingModelType !== 'outcome_based')
        return {
          title: `2026 10-Q Bridge Cohort Medians (${exPltr ? 'ex_PLTR' : 'incl. PLTR'})`,
          subtitle: '34 issuers, 101 E1 quarterly rows across 2026-Q1 through Q4.',
          sourceBadge: 'v_saas_market_panel',
          csvFilename: 'lens13-2026-quarterly.csv',
          csvRows: qb.map((q) => ({
            cohort: q.pricingModelType,
            yoy: q.yoyMedian,
            fcf: q.fcfMedian,
            rule_of_40: q.ruleOf40Median,
            op_margin: q.opMarginMedian,
            sbc_pct: q.sbcPctMedian
          })),
          option: {
            tooltip: { trigger: 'axis' },
            legend: { top: 2, type: 'scroll' },
            grid: { left: 50, right: 24, top: 52, bottom: 34 },
            xAxis: { type: 'category', data: qb.map((q) => COHORT_LABELS[q.pricingModelType] ?? q.pricingModelType) },
            yAxis: { type: 'value', name: 'Median (%)' },
            series: [
              { name: 'YoY Growth', type: 'bar', data: qb.map((q) => q.yoyMedian) },
              { name: 'FCF Margin', type: 'bar', data: qb.map((q) => q.fcfMedian) },
              { name: 'Rule of 40', type: 'bar', data: qb.map((q) => q.ruleOf40Median) },
              { name: 'Op Margin', type: 'bar', data: qb.map((q) => q.opMarginMedian) },
              { name: 'SBC % Rev', type: 'bar', data: qb.map((q) => q.sbcPctMedian) }
            ]
          }
        }
      }
      const counts = data.analysis.ndrDisclosureAttrition.statusCounts
      const keys = Object.keys(counts).sort((a, b) => (counts[b] ?? 0) - (counts[a] ?? 0))
      return {
        title: '10-K NDR Disclosure Attrition (267 Matched Issuer-Years)',
        subtitle: '30 retired_from_10k rows leave only n=4 paired exact NDR issuers.',
        sourceBadge: 'analyze:saas-apocalypse',
        csvFilename: 'lens13-ndr-attrition.csv',
        csvRows: keys.map((k) => ({ status: k, rows: counts[k] ?? 0 })),
        option: {
          tooltip: { trigger: 'axis' },
          grid: { left: 48, right: 24, top: 24, bottom: 48 },
          xAxis: { type: 'category', data: keys.map((k) => NDR_STATUS_LABELS[k] ?? k) },
          yAxis: { type: 'value', name: 'Issuer-Years' },
          series: [
            {
              type: 'bar',
              data: keys.map((k) => ({
                value: counts[k] ?? 0,
                itemStyle: {
                  color: k === 'exact_disclosed' ? '#34d399' : k === 'retired_from_10k' ? '#fb7185' : '#94a3b8'
                }
              }))
            }
          ]
        }
      }
    }

    if (section === 'saturation') {
      if (satHero === 'ces') {
        const sigmas = [0.25, 0.4, 0.5, 0.65, 0.75, 0.9, 1.0, 1.15, 1.25, 1.5, 1.75]
        const distShares = sigmas.map((s) => round(computeCesValueShare(cesAlpha, s, cesRatio).distShare * 100, 2))
        const codeShares = distShares.map((d) => round(100 - d, 2))
        return {
          title: `CES/Baumol Value Share (α=${cesAlpha.toFixed(2)}, p_D/p_C=${cesRatio.toFixed(1)}×)`,
          subtitle: `At σ=${cesSigma.toFixed(2)}, distribution takes ${(computeCesValueShare(cesAlpha, cesSigma, cesRatio).distShare * 100).toFixed(1)}% of equilibrium value.`,
          sourceBadge: 'saas-apocalypse-engine',
          csvFilename: 'lens13-ces-curve.csv',
          csvRows: sigmas.map((s, i) => ({
            sigma: s,
            dist_share_pct: distShares[i] ?? 0,
            code_share_pct: codeShares[i] ?? 0
          })),
          option: {
            tooltip: { trigger: 'axis' },
            legend: { top: 2, type: 'scroll' },
            grid: { left: 48, right: 24, top: 52, bottom: 40 },
            xAxis: {
              type: 'category',
              name: 'σ (Elasticity)',
              nameLocation: 'middle',
              nameGap: 24,
              data: sigmas.map((s) => s.toFixed(2))
            },
            yAxis: { type: 'value', name: 'Share (%)', min: 0, max: 100 },
            series: [
              {
                name: 'Distribution Share %',
                type: 'line',
                smooth: false,
                lineStyle: { color: '#fbbf24', width: 2 },
                data: distShares
              },
              {
                name: 'Code Share %',
                type: 'line',
                smooth: false,
                lineStyle: { color: '#22d3ee', width: 2 },
                data: codeShares
              }
            ]
          }
        }
      }
      if (satHero === 'congestion') {
        const scenarios = [
          computeAttentionCongestionCac('Pre-AI (1×)', 1.0, eta, 0.0),
          computeAttentionCongestionCac('10× Defl.', 0.1, eta, Math.min(0.89, zeroClick * 0.6)),
          computeAttentionCongestionCac('100× Defl.', 0.01, eta, zeroClick),
          computeAttentionCongestionCac('681.8× API', 1 / 681.8, eta, zeroClick),
          computeAttentionCongestionCac('Live Slider', entryCostRatio, eta, zeroClick)
        ]
        return {
          title: `Attention-Congestion CAC Multiplier (η=${eta.toFixed(2)}, θ=${(zeroClick * 100).toFixed(0)}%)`,
          subtitle: 'Multiplicative entry-supply crowding and zero-click funnel decay.',
          sourceBadge: 'saas-apocalypse-engine',
          csvFilename: 'lens13-congestion-cac.csv',
          csvRows: scenarios.map((s) => ({
            scenario: s.label,
            supply_amp: s.supplyAmplifier,
            funnel_amp: s.funnelDecayAmplifier,
            cac_multiplier: s.cacMultiplier
          })),
          option: {
            tooltip: { trigger: 'axis' },
            legend: { top: 2, type: 'scroll' },
            grid: { left: 50, right: 24, top: 52, bottom: 34 },
            xAxis: { type: 'category', data: scenarios.map((s) => s.label) },
            yAxis: { type: 'value', name: 'Multiplier (×)' },
            series: [
              {
                name: 'Supply Crowd',
                type: 'bar',
                data: scenarios.map((s) => s.supplyAmplifier),
                itemStyle: { color: '#22d3ee' }
              },
              {
                name: 'Funnel Decay',
                type: 'bar',
                data: scenarios.map((s) => s.funnelDecayAmplifier),
                itemStyle: { color: '#fbbf24' }
              },
              {
                name: 'Total CAC×',
                type: 'bar',
                data: scenarios.map((s) => s.cacMultiplier),
                itemStyle: { color: '#fb7185' }
              }
            ]
          }
        }
      }
      if (satHero === 'tiers') {
        const a = data.analysis.anchors
        return {
          title: 'ChartMogul AI-Native Retention Cliff (<$50 vs >$250/mo)',
          subtitle: 'Low-ARPA thin wrappers lose 77% GRR annually vs 30% up-market.',
          sourceBadge: 'v_ai_micro_saas_saturation_panel',
          csvFilename: 'lens13-price-tier-cliff.csv',
          csvRows: [
            { tier: '<$50/mo', grr_pct: a.chartmogulLt50GrrPct, nrr_pct: a.chartmogulLt50NrrPct },
            { tier: '>$250/mo', grr_pct: a.chartmogulGt250GrrPct, nrr_pct: a.chartmogulGt250NrrPct }
          ],
          option: {
            tooltip: { trigger: 'axis' },
            legend: { top: 2, type: 'scroll' },
            grid: { left: 50, right: 24, top: 52, bottom: 34 },
            xAxis: { type: 'category', data: ['<$50 / mo (SMB Wrapper)', '>$250 / mo (Enterprise)'] },
            yAxis: { type: 'value', name: 'Retention (%)', max: 100 },
            series: [
              {
                name: 'GRR (%)',
                type: 'bar',
                itemStyle: { color: '#fb7185' },
                data: [a.chartmogulLt50GrrPct, a.chartmogulGt250GrrPct]
              },
              {
                name: 'NRR (%)',
                type: 'bar',
                itemStyle: { color: '#34d399' },
                data: [a.chartmogulLt50NrrPct, a.chartmogulGt250NrrPct]
              }
            ]
          }
        }
      }
      const match = satSeriesList.find((s) => s.metric_name === selectedMetric) ?? satSeriesList[0]
      return {
        title: match ? `${match.metric_name} (${match.unit})` : 'Single-Metric Series',
        subtitle: match
          ? `Isolated ${match.panel_dimension} · ${match.source_regime} preserving signed polarity.`
          : 'No series selected.',
        sourceBadge: 'v_ai_micro_saas_saturation_panel',
        csvFilename: 'lens13-saturation-series.csv',
        csvRows: (match?.points ?? []).map((p) => ({
          metric: match?.metric_name ?? '',
          period: p.period,
          value: p.value,
          signed_value: p.signed_value
        })),
        option: {
          tooltip: { trigger: 'axis' },
          grid: { left: 56, right: 24, top: 28, bottom: 32 },
          xAxis: { type: 'category', data: (match?.points ?? []).map((p) => p.period) },
          yAxis: { type: 'value', name: match?.unit ?? '' },
          series: [
            {
              name: match?.metric_name ?? '',
              type: 'line',
              smooth: false,
              lineStyle: { color: '#22d3ee', width: 2 },
              itemStyle: { color: '#22d3ee' },
              data: (match?.points ?? []).map((p) => p.signed_value)
            }
          ]
        }
      }
    }

    // archetypes
    if (archHero === 'smaa') {
      const rows = smaa.archetypes
      return {
        title: `SMAA Positive-Simplex Rank Probabilities (N=${smaa.gridCount})`,
        subtitle: 'Thin-wrapper control sits #9/9 in 100%; outcome agent #8/9 in 100%.',
        sourceBadge: 'saas-apocalypse-engine',
        csvFilename: 'lens13-smaa-simplex.csv',
        csvRows: rows.map((r) => ({
          id: r.id,
          mean_rank: r.meanRank,
          p_first: r.pFirst,
          p_top3: r.pTop3,
          p_rank8: r.pSecondLast,
          p_last: r.pLast
        })),
        option: {
          tooltip: { trigger: 'axis' },
          legend: { top: 2, type: 'scroll' },
          grid: { left: 12, right: 28, top: 50, bottom: 42, containLabel: true },
          xAxis: { type: 'value', max: 100, name: 'Probability (%)', nameLocation: 'middle', nameGap: 24 },
          yAxis: {
            type: 'category',
            data: [...rows].reverse().map((r) => r.name),
            axisLabel: { fontSize: 10, width: 225, overflow: 'break' }
          },
          series: [
            {
              name: '#1',
              type: 'bar',
              stack: 'p',
              itemStyle: { color: '#34d399' },
              data: [...rows].reverse().map((r) => round(r.pFirst * 100, 1))
            },
            {
              name: '#2–#3',
              type: 'bar',
              stack: 'p',
              itemStyle: { color: '#22d3ee' },
              data: [...rows].reverse().map((r) => round((r.pTop3 - r.pFirst) * 100, 1))
            },
            {
              name: '#4–#7',
              type: 'bar',
              stack: 'p',
              itemStyle: { color: '#94a3b8' },
              data: [...rows].reverse().map((r) => round(Math.max(0, 1 - r.pTop3 - r.pSecondLast - r.pLast) * 100, 1))
            },
            {
              name: '#8',
              type: 'bar',
              stack: 'p',
              itemStyle: { color: '#fbbf24' },
              data: [...rows].reverse().map((r) => round(r.pSecondLast * 100, 1))
            },
            {
              name: '#9 Last',
              type: 'bar',
              stack: 'p',
              itemStyle: { color: '#fb7185' },
              data: [...rows].reverse().map((r) => round(r.pLast * 100, 1))
            }
          ]
        }
      }
    }
    if (archHero === 'radar') {
      const target = archetypes.find((a) => a.id === selectedArchId) ?? archetypes[0]
      const ctrl = archetypes.find((a) => a.isNegativeControl) ?? archetypes[archetypes.length - 1]
      return {
        title: `4-Axis Moat Profile vs Thin-Wrapper Control`,
        subtitle: target ? `${target.name} (${target.targetHorizonWindow}) vs negative control.` : 'Select archetype.',
        sourceBadge: 'v_post_ai_archetypes',
        csvFilename: 'lens13-archetype-radar.csv',
        csvRows: [target, ctrl]
          .filter((x): x is NonNullable<typeof x> => x !== undefined)
          .map((a) => ({
            id: a.id,
            code_insulation: a.codeInsulation,
            non_code_moat: a.nonCodeMoat,
            ownership_resilience: a.ownershipResilience,
            distribution_cac: a.distributionCac
          })),
        option: {
          tooltip: {},
          legend: { top: 2, type: 'scroll' },
          radar: {
            center: ['50%', '57%'],
            radius: '60%',
            indicator: [
              { name: 'Code Insulation', max: 5 },
              { name: 'Non-Code Moat', max: 5 },
              { name: 'Ownership Resil.', max: 5 },
              { name: 'Distribution/CAC', max: 5 }
            ],
            axisName: { color: '#a1a1aa', fontSize: 10 },
            splitLine: { lineStyle: { color: 'rgba(255,255,255,0.08)' } },
            splitArea: { show: false }
          },
          series: [
            {
              type: 'radar',
              data: [
                target
                  ? {
                      name: target.name,
                      value: [
                        target.codeInsulation,
                        target.nonCodeMoat,
                        target.ownershipResilience,
                        target.distributionCac
                      ],
                      lineStyle: { color: '#22d3ee', width: 2 },
                      areaStyle: { color: 'rgba(34,211,238,0.18)' }
                    }
                  : { name: 'None', value: [0, 0, 0, 0] },
                ctrl
                  ? {
                      name: 'Thin-Wrapper Control',
                      value: [ctrl.codeInsulation, ctrl.nonCodeMoat, ctrl.ownershipResilience, ctrl.distributionCac],
                      lineStyle: { color: '#fb7185', width: 2 },
                      areaStyle: { color: 'rgba(251,113,133,0.16)' }
                    }
                  : { name: 'Control', value: [1, 1, 1, 1] }
              ]
            }
          ]
        }
      }
    }
    if (archHero === 'analogs') {
      const nc = data.analysis.negativeControlContrast
      return {
        title: 'Historical Analog Cohort Survival Contrast (n=54)',
        subtitle: 'Thin wrappers 16.7% (4.7 yr) vs non-control archetypes 62.5% (15.2 yr).',
        sourceBadge: 'v_software_survival_panel',
        csvFilename: 'lens13-analog-contrast.csv',
        csvRows: [
          {
            group: 'Thin-Wrapper Control',
            analogs: nc.controlAnalogCount,
            survived: nc.controlActiveOrAcquiredCount,
            survival_rate_pct: nc.controlSurvivalRatePct,
            mean_duration_years: nc.controlMeanDurationYears
          },
          {
            group: 'Non-Control (8 Archetypes)',
            analogs: nc.nonControlAnalogCount,
            survived: nc.nonControlActiveOrAcquiredCount,
            survival_rate_pct: nc.nonControlSurvivalRatePct,
            mean_duration_years: nc.nonControlMeanDurationYears
          }
        ],
        option: {
          tooltip: { trigger: 'axis' },
          legend: { top: 2, type: 'scroll' },
          grid: { left: 50, right: 48, top: 52, bottom: 34 },
          xAxis: { type: 'category', data: ['Thin-Wrapper Control (n=6)', '8 Non-Control Archetypes (n=48)'] },
          yAxis: [
            { type: 'value', name: 'Survival (%)', max: 100 },
            { type: 'value', name: 'Mean Years', max: 20 }
          ],
          series: [
            {
              name: 'Active/Acquired %',
              type: 'bar',
              itemStyle: { color: '#34d399' },
              data: [nc.controlSurvivalRatePct, nc.nonControlSurvivalRatePct]
            },
            {
              name: 'Mean Duration (yr)',
              type: 'bar',
              yAxisIndex: 1,
              itemStyle: { color: '#22d3ee' },
              data: [nc.controlMeanDurationYears, nc.nonControlMeanDurationYears]
            }
          ]
        }
      }
    }
    const rev = [...scored].reverse()
    return {
      title: 'Live Weighted Archetype Scores (1–5 Rubric)',
      subtitle: `Weights: C=${(weights[0] * 100).toFixed(0)}% M=${(weights[1] * 100).toFixed(0)}% O=${(weights[2] * 100).toFixed(0)}% D=${(weights[3] * 100).toFixed(0)}%.`,
      sourceBadge: 'saas-apocalypse-engine',
      csvFilename: 'lens13-weighted-archetypes.csv',
      csvRows: scored.map((r) => ({ id: r.id, rank: r.rank, score: r.score, horizon: r.targetHorizonWindow })),
      option: {
        tooltip: { trigger: 'axis' },
        grid: { left: 12, right: 32, top: 44, bottom: 42, containLabel: true },
        xAxis: { type: 'value', min: 0, max: 5, name: 'Weighted Score', nameLocation: 'middle', nameGap: 24 },
        yAxis: {
          type: 'category',
          data: rev.map((r) => `#${r.rank} ${r.name}`),
          axisLabel: { fontSize: 10, width: 225, overflow: 'break' }
        },
        series: [
          {
            type: 'bar',
            data: rev.map((r) => ({
              value: r.score,
              id: r.id,
              itemStyle: {
                color: r.isNegativeControl ? '#fb7185' : r.id === selectedArchId ? '#fbbf24' : '#22d3ee'
              }
            }))
          }
        ]
      }
    }
  }, [
    section,
    panHero,
    pivHero,
    satHero,
    archHero,
    annual,
    exPltr,
    data,
    indexes,
    pivots,
    satSeriesList,
    selectedMetric,
    cesAlpha,
    cesSigma,
    cesRatio,
    entryCostRatio,
    eta,
    zeroClick,
    archetypes,
    smaa,
    scored,
    weights,
    selectedArchId
  ])

  const modeControls = (): {
    keys: readonly string[]
    labels: Readonly<Record<string, string>>
    active: string
    onSelect: (m: string) => void
  } => {
    if (section === 'panel') {
      return {
        keys: PAN_HERO_MODES,
        labels: PAN_LABELS,
        active: panHero,
        onSelect: (m) => {
          setPanHero(m as PanHeroMode)
          writeUrlParam('panHero', m, 'ev_scatter')
        }
      }
    }
    if (section === 'pivots') {
      return {
        keys: PIV_HERO_MODES,
        labels: PIV_LABELS,
        active: pivHero,
        onSelect: (m) => {
          setPivHero(m as PivHeroMode)
          writeUrlParam('pivHero', m, 'bvp')
        }
      }
    }
    if (section === 'saturation') {
      return {
        keys: SAT_HERO_MODES,
        labels: SAT_LABELS,
        active: satHero,
        onSelect: (m) => {
          setSatHero(m as SatHeroMode)
          writeUrlParam('satHero', m, 'ces')
        }
      }
    }
    return {
      keys: ARCH_HERO_MODES,
      labels: ARCH_LABELS,
      active: archHero,
      onSelect: (m) => {
        setArchHero(m as ArchHeroMode)
        writeUrlParam('archHero', m, 'scores')
      }
    }
  }

  const mc = modeControls()

  return (
    <div className="flex flex-col gap-3">
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-2 border border-base-content/10 bg-base-200/85 px-3 py-1.5 lg:flex-nowrap">
        <div role="tablist" aria-label="Lens 13 sections" className="tabs tabs-box tabs-xs flex-nowrap bg-base-300/70">
          {SECTION_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={section === t.id}
              onClick={() => changeSection(t.id)}
              className={`tab font-mono-tabular shrink-0 whitespace-nowrap ${section === t.id ? 'tab-active text-primary' : 'text-base-content/65'}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <select
            aria-label="Select SaaS chart view"
            className="select select-xs select-bordered font-mono-tabular bg-base-300 pr-8 text-xs"
            value={mc.active}
            onChange={(e) => mc.onSelect(e.target.value)}
          >
            {mc.keys.map((k) => (
              <option key={k} value={k}>
                {mc.labels[k] ?? k}
              </option>
            ))}
          </select>
          {(section === 'panel' || (section === 'pivots' && pivHero === 'quarterly')) && (
            <button
              type="button"
              onClick={toggleExPltr}
              className={`btn btn-xs font-mono-tabular shrink-0 whitespace-nowrap text-[10px] ${exPltr ? 'btn-warning btn-soft border border-warning/40' : 'btn-outline border-error/40 text-error'}`}
            >
              {exPltr ? 'ex_PLTR ✓' : 'incl. PLTR'}
            </button>
          )}
        </div>
      </div>

      <HudChart
        title={chartConfig.title}
        subtitle={chartConfig.subtitle}
        sourceBadge={chartConfig.sourceBadge}
        ariaLabel={chartConfig.title}
        heightPx={420}
        option={chartConfig.option}
        csvRows={chartConfig.csvRows}
        csvFilename={chartConfig.csvFilename}
        onChartClick={(params) => {
          const d = params.data as { orgId?: string; id?: string } | undefined
          if (section === 'panel' && d?.orgId) {
            writeUrlParam('issuerId', d.orgId, '')
            dispatchSaasIssuerSelect({ issuerId: d.orgId })
          }
          if (section === 'archetypes' && d?.id) {
            setSelectedArchId(d.id)
            writeUrlParam('archetypeId', d.id, 'arch-embedded-transaction-rail')
            dispatchSaasArchetypeSelect({ archetypeId: d.id })
          }
        }}
      />
    </div>
  )
}
