import type {
  GuideArchetypePoint,
  GuideBubbleCycle,
  GuideDeflationQuarter,
  GuideEciPoint,
  GuideGpuSpotPoint,
  GuideMoravecPoint,
  GuideRegimePoint
} from '@data/builders/guide-ru'
import type { CsvPrimitive } from '@lib/csv-export'
import { HUD_PALETTE } from '@lib/echarts-theme'
import type { EChartsOption } from 'echarts'

export type GuideLocale = 'en' | 'ru'

const GRID_COLOR = 'rgba(255,255,255,0.07)'
const AXIS_COLOR = 'rgba(255,255,255,0.2)'
const LABEL_COLOR = '#a1a1aa'
const [CYAN, EMERALD, AMBER, CRIMSON, VIOLET, SLATE] = HUD_PALETTE

export interface ChartBundle {
  readonly option: EChartsOption
  readonly csvRows: readonly Record<string, CsvPrimitive>[]
  readonly csvFilename: string
}

const RU_BUBBLE_NAMES: Readonly<Record<string, string>> = {
  'uk-railways-1840s': 'Ж/д Британии (1840-е)',
  'electrification-1890s': 'Электрификация (1890–29)',
  'radio-rca-1920s': 'Радио / RCA (1920-е)',
  'dotcom-telecom-1995': 'Доткомы / оптика (1995–00)',
  'genomics-biotech-2000': 'Геномика (1999–00)',
  'cleantech-solar-2008': 'Солнечная энергия (2008)',
  'av-hype-2015': 'Беспилотники (2015–21)',
  'ai-cycle-2022-present': 'Цикл ИИ (2022–сейчас)'
}

const RU_REGIME_NAMES: Readonly<Record<string, string>> = {
  A: 'A · Быстрый взлёт / RSI',
  B: 'B · Неравномерный Tool-AI',
  C: 'C · Волны S-кривых',
  D: 'D · Насыщение / Solow 2.0',
  E: 'E · Сдувание пузыря / пауза'
}

const RU_ARCHETYPE_NAMES: Readonly<Record<string, string>> = {
  embedded_transaction_rail: 'Платёжный контур',
  regulated_liability_verification: 'Регулир. верификация',
  physical_hardware_coupled: 'Связка с железом',
  proprietary_data_system_of_record: 'Система учёта (SoR)',
  open_core_protocol_runtime: 'Open-core протокол',
  human_trust_curated_network: 'Граф доверия людей',
  local_first_sovereign_owned: 'Local-first владение',
  outcome_priced_vertical_agent: 'Оплата за результат',
  thin_ai_wrapper_crud_control: 'Тонкая обёртка (контр.)'
}

const RU_SUBSYSTEM_NAMES: Readonly<Record<string, string>> = {
  'sub-chemosensory-olfaction-gustation': 'Обоняние и вкус',
  'sub-vestibular-balance-gyroscope': 'Вестибулярный баланс',
  'sub-spinal-reflex-locomotion': 'Спинальные рефлексы',
  'sub-proprioception-motor-control': 'Проприоцепция и моторика',
  'sub-somatosensory-tactile-hand': 'Осязание и кисть',
  'sub-early-visual-cortex': 'Ранняя зрительная кора',
  'sub-auditory-processing': 'Обработка слуха',
  'sub-spatial-navigation-hippocampus': 'Навигация (гиппокамп)',
  'sub-social-theory-of-mind': 'Модель психики (ToM)',
  'sub-spoken-language-broca-wernicke': 'Устная речь',
  'sub-formal-math-symbolic-logic': 'Формальная математика',
  'sub-reading-writing-vwfa': 'Чтение и письмо'
}

const subLabel = (p: GuideMoravecPoint, locale: GuideLocale): string =>
  locale === 'ru' ? (RU_SUBSYSTEM_NAMES[p.id] ?? p.shortName) : p.shortName

export const buildCapabilityCostChart = (
  eciFrontier: readonly GuideEciPoint[],
  deflationQuarters: readonly GuideDeflationQuarter[],
  locale: GuideLocale = 'en'
): ChartBundle => {
  const isRu = locale === 'ru'
  const eciDates = eciFrontier.map((p) => p.date.slice(0, 7))
  const defDates = deflationQuarters.map((q) => q.date.slice(0, 7))
  const allDates = Array.from(new Set([...eciDates, ...defDates])).sort()

  const eciByMonth = new Map<string, number>()
  for (const p of eciFrontier) {
    const key = p.date.slice(0, 7)
    const prev = eciByMonth.get(key)
    if (prev === undefined || p.value > prev) eciByMonth.set(key, p.value)
  }
  const def120ByMonth = new Map<string, number | null>()
  const def130ByMonth = new Map<string, number | null>()
  for (const q of deflationQuarters) {
    def120ByMonth.set(q.date.slice(0, 7), q.t120)
    def130ByMonth.set(q.date.slice(0, 7), q.t130)
  }

  return {
    option: {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'cross' }
      },
      legend: {
        top: 0,
        textStyle: { color: LABEL_COLOR, fontSize: 11 }
      },
      grid: { left: 52, right: 62, top: 44, bottom: 38 },
      xAxis: {
        type: 'category',
        data: allDates,
        axisLine: { lineStyle: { color: AXIS_COLOR } },
        axisLabel: { color: LABEL_COLOR, fontSize: 10 }
      },
      yAxis: [
        {
          type: 'value',
          name: isRu ? 'Балл ECI' : 'ECI Score',
          min: 115,
          nameTextStyle: { color: CYAN, fontSize: 10 },
          axisLabel: { color: LABEL_COLOR, fontSize: 10 },
          splitLine: { lineStyle: { color: GRID_COLOR } }
        },
        {
          type: 'log',
          name: isRu ? '$/1 млн ток. (log)' : '$/1M tok (log)',
          nameTextStyle: { color: AMBER, fontSize: 10 },
          axisLabel: {
            color: LABEL_COLOR,
            fontSize: 10,
            formatter: (v: number) => `$${v >= 1 ? v.toFixed(0) : v.toFixed(2)}`
          },
          splitLine: { show: false }
        }
      ],
      series: [
        {
          name: isRu ? 'Потолок ECI (слева)' : 'Frontier ECI (left)',
          type: 'line',
          connectNulls: true,
          smooth: 0.25,
          symbolSize: 6,
          lineStyle: { color: CYAN, width: 2.5 },
          itemStyle: { color: CYAN },
          data: allDates.map((d) => eciByMonth.get(d) ?? null)
        },
        {
          name: isRu ? 'ECI ≥120 $/1 млн ток. (log)' : 'ECI ≥120 $/1M tok (log)',
          type: 'line',
          yAxisIndex: 1,
          connectNulls: true,
          smooth: 0.2,
          symbolSize: 5,
          lineStyle: { color: AMBER, width: 2, type: 'dashed' },
          itemStyle: { color: AMBER },
          data: allDates.map((d) => def120ByMonth.get(d) ?? null)
        },
        {
          name: isRu ? 'ECI ≥130 $/1 млн ток. (log)' : 'ECI ≥130 $/1M tok (log)',
          type: 'line',
          yAxisIndex: 1,
          connectNulls: true,
          smooth: 0.2,
          symbolSize: 5,
          lineStyle: { color: EMERALD, width: 2 },
          itemStyle: { color: EMERALD },
          data: allDates.map((d) => def130ByMonth.get(d) ?? null)
        }
      ]
    },
    csvRows: allDates.map((d) => ({
      month: d,
      frontier_eci: eciByMonth.get(d) ?? null,
      eci120_usd_per_m_tokens: def120ByMonth.get(d) ?? null,
      eci130_usd_per_m_tokens: def130ByMonth.get(d) ?? null
    })),
    csvFilename: 'guide-ch1-capabilities-vs-cost.csv'
  }
}

export const buildBubbleCliometricsChart = (
  cycles: readonly GuideBubbleCycle[],
  locale: GuideLocale = 'en'
): ChartBundle => {
  const isRu = locale === 'ru'
  const labels = cycles.map((c) => (isRu ? (RU_BUBBLE_NAMES[c.id] ?? c.shortName) : c.shortName))
  return {
    option: {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' }
      },
      legend: {
        top: 0,
        textStyle: { color: LABEL_COLOR, fontSize: 11 }
      },
      grid: { left: isRu ? 86 : 64, right: 54, top: 44, bottom: 78 },
      xAxis: {
        type: 'category',
        data: labels,
        axisLine: { lineStyle: { color: AXIS_COLOR } },
        axisLabel: { color: LABEL_COLOR, fontSize: 10, rotate: 24, interval: 0 }
      },
      yAxis: [
        {
          type: 'value',
          name: isRu ? 'CapEx % ВВП' : 'CapEx % GDP',
          nameTextStyle: { color: AMBER, fontSize: 10 },
          axisLabel: { color: LABEL_COLOR, fontSize: 10, formatter: (v: number) => `${v}%` },
          splitLine: { lineStyle: { color: GRID_COLOR } }
        },
        {
          type: 'value',
          name: isRu ? 'Срок службы (лет)' : 'Asset Life (yr)',
          nameTextStyle: { color: CYAN, fontSize: 10 },
          axisLabel: { color: LABEL_COLOR, fontSize: 10, formatter: (v: number) => (isRu ? `${v} л.` : `${v}y`) },
          splitLine: { show: false }
        }
      ],
      series: [
        {
          name: isRu ? 'Пик CapEx % ВВП (середина)' : 'Peak CapEx % GDP (mid)',
          type: 'bar',
          barMaxWidth: 28,
          data: cycles.map((c) => ({
            value: c.capexGdpMid,
            itemStyle: { color: c.isOngoing ? CRIMSON : AMBER, borderRadius: [2, 2, 0, 0] }
          }))
        },
        {
          name: isRu ? 'Срок жизни базового актива (лет)' : 'Core Asset Life (years)',
          type: 'line',
          yAxisIndex: 1,
          symbolSize: 8,
          lineStyle: { color: CYAN, width: 2 },
          itemStyle: { color: CYAN },
          data: cycles.map((c) => c.assetLifeYears)
        }
      ]
    },
    csvRows: cycles.map((c) => ({
      cycle_id: c.id,
      era: c.eraSpan,
      capex_pct_gdp_low: c.capexGdpLow,
      capex_pct_gdp_mid: c.capexGdpMid,
      capex_pct_gdp_high: c.capexGdpHigh,
      asset_life_years: c.assetLifeYears,
      peak_shiller_cape: c.peakCape,
      sector_drawdown_pct: c.sectorDrawdownPct,
      sp500_real_drawdown_pct: c.sp500RealDrawdownPct,
      patience_quarters: c.patienceQuarters,
      shadow_intensity: c.shadowIntensity
    })),
    csvFilename: 'guide-ch3-historical-bubbles.csv'
  }
}

export const buildGpuSpotChart = (gpuSpot: readonly GuideGpuSpotPoint[], locale: GuideLocale = 'en'): ChartBundle => {
  const isRu = locale === 'ru'
  return {
    option: {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' }
      },
      legend: {
        top: 0,
        textStyle: { color: LABEL_COLOR, fontSize: 11 }
      },
      grid: { left: 54, right: 54, top: 44, bottom: 38 },
      xAxis: {
        type: 'category',
        data: gpuSpot.map((g) => g.gen),
        axisLine: { lineStyle: { color: AXIS_COLOR } },
        axisLabel: { color: LABEL_COLOR, fontSize: 11 }
      },
      yAxis: [
        {
          type: 'value',
          name: isRu ? '$/GPU-ч' : '$/GPU-hr',
          nameTextStyle: { color: CYAN, fontSize: 10 },
          axisLabel: { color: LABEL_COLOR, fontSize: 10, formatter: (v: number) => `$${v}` },
          splitLine: { lineStyle: { color: GRID_COLOR } }
        },
        {
          type: 'value',
          name: isRu ? '$/H100e-ч' : '$/H100e-hr',
          nameTextStyle: { color: EMERALD, fontSize: 10 },
          axisLabel: { color: LABEL_COLOR, fontSize: 10, formatter: (v: number) => `$${v}` },
          splitLine: { show: false }
        }
      ],
      series: [
        {
          name: isRu ? 'CoreWeave On-Demand' : 'CoreWeave On-Demand',
          type: 'bar',
          barMaxWidth: 22,
          itemStyle: { color: AMBER },
          data: gpuSpot.map((g) => g.onDemandUsd)
        },
        {
          name: isRu ? 'CoreWeave Спот' : 'CoreWeave Spot',
          type: 'bar',
          barMaxWidth: 22,
          itemStyle: { color: CRIMSON },
          data: gpuSpot.map((g) => g.spotUsd)
        },
        {
          name: isRu ? 'Неооблака $/H100e-ч' : 'Neocloud $/H100e-hr',
          type: 'line',
          yAxisIndex: 1,
          connectNulls: true,
          symbolSize: 8,
          lineStyle: { color: EMERALD, width: 2 },
          itemStyle: { color: EMERALD },
          data: gpuSpot.map((g) => g.neocloudH100eUsd)
        }
      ]
    },
    csvRows: gpuSpot.map((g) => ({
      gpu_generation: g.gen,
      coreweave_on_demand_usd_hr: g.onDemandUsd,
      coreweave_spot_usd_hr: g.spotUsd,
      spot_discount_pct: g.discountPct,
      silicon_data_neocloud_usd_hr: g.neocloudUsd,
      neocloud_usd_per_h100e_hr: g.neocloudH100eUsd
    })),
    csvFilename: 'guide-ch3-gpu-spot-repricing.csv'
  }
}

export const buildInverseMoravecChart = (
  points: readonly GuideMoravecPoint[],
  locale: GuideLocale = 'en'
): ChartBundle => {
  const isRu = locale === 'ru'
  const polarityColor = (score: number): string => {
    if (score >= 1) return EMERALD
    if (score === 0) return AMBER
    return CRIMSON
  }
  const ordered = [...points].sort((a, b) => a.log10OnsetMid - b.log10OnsetMid)
  return {
    option: {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' }
      },
      grid: { left: 190, right: 62, top: 26, bottom: 42 },
      xAxis: {
        type: 'value',
        name: isRu ? 'log10(эволюционный возраст, лет)' : 'log10(Evolutionary Age, years)',
        nameLocation: 'middle',
        nameGap: 26,
        min: 3.5,
        max: 9.2,
        nameTextStyle: { color: LABEL_COLOR, fontSize: 10 },
        axisLabel: {
          color: LABEL_COLOR,
          fontSize: 10,
          formatter: (v: number) => {
            if (isRu) {
              if (v >= 8) return '100+ млн'
              if (v >= 7) return '10 млн'
              if (v >= 6) return '1 млн'
              if (v >= 5) return '100 тыс.'
              return '10 тыс.'
            }
            if (v >= 8) return '100M+ yr'
            if (v >= 7) return '10M yr'
            if (v >= 6) return '1M yr'
            if (v >= 5) return '100k yr'
            return '10k yr'
          }
        },
        splitLine: { lineStyle: { color: GRID_COLOR } }
      },
      yAxis: {
        type: 'category',
        data: ordered.map((p) => subLabel(p, locale)),
        axisLine: { lineStyle: { color: AXIS_COLOR } },
        axisLabel: { color: '#e4e4e7', fontSize: 10 }
      },
      series: [
        {
          name: isRu ? 'Возраст (log10 лет)' : 'Evolutionary Age (log10 yr)',
          type: 'bar',
          barMaxWidth: 18,
          data: ordered.map((p) => ({
            value: Number(p.log10OnsetMid.toFixed(2)),
            itemStyle: { color: polarityColor(p.moravecScore), borderRadius: [0, 2, 2, 0] }
          })),
          label: {
            show: true,
            position: 'right',
            color: LABEL_COLOR,
            fontSize: 9,
            formatter: (params: { dataIndex: number }) => {
              const p = ordered[params.dataIndex]
              if (!p) return ''
              if (isRu) {
                if (p.moravecScore >= 1) return 'Люди'
                if (p.moravecScore === 0) return 'Смешанно'
                return 'ИИ'
              }
              if (p.moravecScore >= 1) return 'Human-led'
              if (p.moravecScore === 0) return 'Mixed'
              return 'AI-led'
            }
          }
        }
      ]
    },
    csvRows: ordered.map((p) => ({
      subsystem_id: p.id,
      name: p.name,
      evolutionary_class: p.evolutionaryClass,
      onset_mid_mya: p.onsetMidMya,
      log10_onset_years_mid: p.log10OnsetMid,
      moravec_polarity: p.moravecPolarity,
      moravec_score: p.moravecScore,
      latency_mid_ms: p.latencyMidMs
    })),
    csvFilename: 'guide-ch4-inverse-moravec.csv'
  }
}

export const buildRegimeOddsChart = (
  regime2030: readonly GuideRegimePoint[],
  regime2040: readonly GuideRegimePoint[],
  mode: 'both' | '2030' | '2040',
  locale: GuideLocale = 'en'
): ChartBundle => {
  const isRu = locale === 'ru'
  const labels = regime2030.map((r) => (isRu ? (RU_REGIME_NAMES[r.code] ?? r.shortName) : r.shortName))
  const series: EChartsOption['series'] = []

  if (mode === 'both' || mode === '2030') {
    series.push({
      name: isRu ? 'Априорная оценка 2030 (%)' : '2030 Prior (%)',
      type: 'bar',
      barMaxWidth: 28,
      data: regime2030.map((r) => ({
        value: Number((r.prob * 100).toFixed(1)),
        itemStyle: { color: r.code === 'E' ? CRIMSON : CYAN, borderRadius: [2, 2, 0, 0] }
      }))
    })
  }

  if (mode === 'both' || mode === '2040') {
    series.push({
      name: isRu ? 'Априорная оценка 2040 (%)' : '2040 Prior (%)',
      type: 'bar',
      barMaxWidth: 28,
      data: regime2040.map((r) => ({
        value: Number((r.prob * 100).toFixed(1)),
        itemStyle: { color: r.code === 'E' ? AMBER : VIOLET, borderRadius: [2, 2, 0, 0] }
      }))
    })
  }

  return {
    option: {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        valueFormatter: (v) => `${v}%`
      },
      legend: {
        top: 0,
        textStyle: { color: LABEL_COLOR, fontSize: 11 }
      },
      grid: { left: 60, right: 24, top: 44, bottom: 68 },
      xAxis: {
        type: 'category',
        data: labels,
        axisLine: { lineStyle: { color: AXIS_COLOR } },
        axisLabel: { color: LABEL_COLOR, fontSize: 10, rotate: 16, interval: 0 }
      },
      yAxis: {
        type: 'value',
        name: isRu ? 'Вероятность' : 'Probability',
        max: 45,
        nameTextStyle: { color: LABEL_COLOR, fontSize: 10 },
        axisLabel: { color: LABEL_COLOR, fontSize: 10, formatter: (v: number) => `${v}%` },
        splitLine: { lineStyle: { color: GRID_COLOR } }
      },
      series
    },
    csvRows: regime2030.map((r, idx) => {
      const r40 = regime2040[idx]
      return {
        code: r.code,
        regime: r.name,
        prob_2030_pct: Number((r.prob * 100).toFixed(1)),
        low_2030_pct: Number((r.low * 100).toFixed(1)),
        high_2030_pct: Number((r.high * 100).toFixed(1)),
        prob_2040_pct: r40 ? Number((r40.prob * 100).toFixed(1)) : null,
        low_2040_pct: r40 ? Number((r40.low * 100).toFixed(1)) : null,
        high_2040_pct: r40 ? Number((r40.high * 100).toFixed(1)) : null
      }
    }),
    csvFilename: 'guide-ch6-regime-odds.csv'
  }
}

export const buildArchetypesChart = (
  archetypes: readonly GuideArchetypePoint[],
  locale: GuideLocale = 'en'
): ChartBundle => {
  const isRu = locale === 'ru'
  const ordered = [...archetypes].reverse()
  return {
    option: {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' }
      },
      legend: {
        top: 0,
        textStyle: { color: LABEL_COLOR, fontSize: 10 }
      },
      grid: { left: 168, right: 32, top: 44, bottom: 34 },
      xAxis: {
        type: 'value',
        max: 20,
        name: isRu ? 'Сумма осей (4×1–5)' : 'Axis Sum (4×1–5)',
        nameLocation: 'middle',
        nameGap: 22,
        nameTextStyle: { color: SLATE, fontSize: 10 },
        axisLabel: { color: LABEL_COLOR, fontSize: 10 },
        splitLine: { lineStyle: { color: GRID_COLOR } }
      },
      yAxis: {
        type: 'category',
        data: ordered.map((a) => (isRu ? (RU_ARCHETYPE_NAMES[a.archetypeClass] ?? a.shortName) : a.shortName)),
        axisLine: { lineStyle: { color: AXIS_COLOR } },
        axisLabel: {
          color: '#e4e4e7',
          fontSize: 10
        }
      },
      series: [
        {
          name: isRu ? 'Защита от копир. кода' : 'Code Insulation',
          type: 'bar',
          stack: 'axes',
          barMaxWidth: 20,
          itemStyle: { color: CYAN },
          data: ordered.map((a) => a.codeInsulation)
        },
        {
          name: isRu ? 'Некодовый ров' : 'Non-Code Moat',
          type: 'bar',
          stack: 'axes',
          barMaxWidth: 20,
          itemStyle: { color: EMERALD },
          data: ordered.map((a) => a.moat)
        },
        {
          name: isRu ? 'Устойчивость владения' : 'Ownership Resilience',
          type: 'bar',
          stack: 'axes',
          barMaxWidth: 20,
          itemStyle: { color: VIOLET },
          data: ordered.map((a) => a.ownership)
        },
        {
          name: isRu ? 'Дистрибуция / CAC' : 'Distribution / CAC',
          type: 'bar',
          stack: 'axes',
          barMaxWidth: 20,
          itemStyle: { color: AMBER },
          data: ordered.map((a) => a.cac)
        }
      ]
    },
    csvRows: archetypes.map((a) => ({
      archetype_id: a.id,
      name: a.shortName,
      is_negative_control: a.isNegativeControl,
      horizon: a.horizon,
      code_insulation_1_5: a.codeInsulation,
      non_code_moat_1_5: a.moat,
      ownership_resilience_1_5: a.ownership,
      distribution_cac_1_5: a.cac,
      analog_surviving: a.analogSurv,
      analog_total: a.analogTotal
    })),
    csvFilename: 'guide-ch8-builder-archetypes.csv'
  }
}
