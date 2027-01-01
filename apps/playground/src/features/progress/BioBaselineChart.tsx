import { HudChart } from '@components/HudChart'
import type { ProgressPayload } from '@data/builders/progress'
import type { CsvPrimitive } from '@lib/csv-export'
import type { EChartsOption } from 'echarts'
import { useEffect, useMemo, useState } from 'react'
import { BIO_MODES, type BioMode, J_PER_TOK_MODES, type JPerTokMode, readUrlParam, writeUrlParam } from './url-state'

interface BioBaselineChartProps {
  readonly data: ProgressPayload
}

const formatLogRatio = (val: number): string => {
  if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(0)}M×`
  if (val >= 1_000) return `${Math.round(val / 1_000)}k×`
  return `${val}×`
}

export const BioBaselineChart = ({ data }: BioBaselineChartProps) => {
  const [bioMode, setBioMode] = useState<BioMode>('pretrain')
  const [jPerTok, setJPerTok] = useState<JPerTokMode>('0.5')

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    setBioMode(readUrlParam(params, 'bioMode', BIO_MODES, 'pretrain'))
    setJPerTok(readUrlParam(params, 'jPerTok', J_PER_TOK_MODES, '0.5'))
  }, [])

  const updateBioMode = (next: BioMode): void => {
    setBioMode(next)
    writeUrlParam('bioMode', next, 'pretrain')
  }

  const updateJPerTok = (next: JPerTokMode): void => {
    setJPerTok(next)
    writeUrlParam('jPerTok', next, '0.5')
  }

  const { sampleEfficiencyByYear, peakTrainingPowerByYear, inferenceEnergyProxy, humanRef } = data.biological

  const option: EChartsOption = useMemo(() => {
    if (bioMode === 'pretrain') {
      const years = Array.from(
        new Set([...sampleEfficiencyByYear.map((r) => r.year), ...peakTrainingPowerByYear.map((r) => r.year)])
      ).sort((a, b) => a - b)
      const tokByYr = new Map(sampleEfficiencyByYear.map((r) => [r.year, r]))
      const mwByYr = new Map(peakTrainingPowerByYear.map((r) => [r.year, r]))

      return {
        grid: { left: 54, right: 16, top: 38, bottom: 28 },
        legend: { top: 2, data: ['Tokens / 1B Words', 'Peak Power / 20W Brain'] },
        tooltip: {
          trigger: 'axis',
          formatter: (params: unknown) => {
            const list = Array.isArray(params) ? params : []
            const first = list[0] as { dataIndex?: number } | undefined
            const yr = years[first?.dataIndex ?? 0]
            if (yr === undefined) return ''
            const tok = tokByYr.get(yr)
            const mw = mwByYr.get(yr)
            return [
              `<strong>${yr} Frontier vs. Biology</strong>`,
              tok
                ? `Tokens: ${tok.maxTokensT.toFixed(2)}T (${tok.ratioVs1BTokensX.toLocaleString('en-US')}×–${tok.ratioVs100MTokensX.toLocaleString('en-US')}×)`
                : 'Tokens: —',
              mw
                ? `Peak power: ${mw.maxPowerMw.toFixed(2)} MW (${mw.ratioVs20WBrainX.toLocaleString('en-US')}× 20W)`
                : 'Peak power: —'
            ].join('<br/>')
          }
        },
        xAxis: { type: 'category', data: years.map(String) },
        yAxis: {
          type: 'log',
          min: 10,
          axisLabel: { formatter: (val: number) => formatLogRatio(val) }
        },
        series: [
          {
            name: 'Tokens / 1B Words',
            type: 'line',
            symbolSize: 6,
            lineStyle: { color: '#22d3ee', width: 2 },
            itemStyle: { color: '#22d3ee' },
            data: years.map((yr) => tokByYr.get(yr)?.ratioVs1BTokensX ?? null)
          },
          {
            name: 'Peak Power / 20W Brain',
            type: 'line',
            symbolSize: 6,
            lineStyle: { color: '#fb7185', width: 2 },
            itemStyle: { color: '#fb7185' },
            data: years.map((yr) => mwByYr.get(yr)?.ratioVs20WBrainX ?? null)
          }
        ]
      }
    }

    const keys = [
      ['0.1', '0.1 J/tok (low)', 'low01J'],
      ['0.5', '0.5 J/tok (mid)', 'mid05J'],
      ['2.0', '2.0 J/tok (high)', 'high20J']
    ] as const

    return {
      grid: { left: 54, right: 16, top: 38, bottom: 28 },
      legend: { top: 2, data: ['Median Run (11.98M tok)', 'Max Run (83.24M tok)'] },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (params: unknown) => {
          const list = Array.isArray(params) ? params : []
          const first = list[0] as { dataIndex?: number } | undefined
          const spec = keys[first?.dataIndex ?? 0]
          if (!spec) return ''
          const [, label, field] = spec
          const medMj = (inferenceEnergyProxy.medianRunEnergyKj[field] ?? 0) / 1000
          const maxMj = (inferenceEnergyProxy.maxRunEnergyKj[field] ?? 0) / 1000
          const medX = inferenceEnergyProxy.medianRatioVs30MinHumanBrainX[field] ?? 0
          const maxX = inferenceEnergyProxy.maxRatioVs30MinHumanBrainX[field] ?? 0
          return [
            `<strong>${label}</strong>`,
            `Median (${inferenceEnergyProxy.costMedianUsd?.toFixed(2) ?? '—'} USD): ${medMj.toFixed(2)} MJ (${medX}× 36 kJ)`,
            `Max (${inferenceEnergyProxy.costMaxUsd?.toFixed(2) ?? '—'} USD): ${maxMj.toFixed(2)} MJ (${maxX}× 36 kJ)`
          ].join('<br/>')
        }
      },
      xAxis: { type: 'category', data: keys.map((k) => k[1]) },
      yAxis: {
        type: 'log',
        name: '× 36 kJ brain',
        min: 10,
        axisLabel: { formatter: (val: number) => `${val}×` }
      },
      series: [
        {
          name: 'Median Run (11.98M tok)',
          type: 'bar',
          barWidth: '30%',
          data: keys.map(([key, , field]) => ({
            value: inferenceEnergyProxy.medianRatioVs30MinHumanBrainX[field] ?? 0,
            itemStyle: { color: '#22d3ee', opacity: jPerTok === key ? 1 : 0.42 }
          }))
        },
        {
          name: 'Max Run (83.24M tok)',
          type: 'bar',
          barWidth: '30%',
          data: keys.map(([key, , field]) => ({
            value: inferenceEnergyProxy.maxRatioVs30MinHumanBrainX[field] ?? 0,
            itemStyle: { color: '#fb7185', opacity: jPerTok === key ? 1 : 0.42 }
          }))
        }
      ]
    }
  }, [bioMode, inferenceEnergyProxy, jPerTok, peakTrainingPowerByYear, sampleEfficiencyByYear])

  const csvRows: readonly Record<string, CsvPrimitive>[] = useMemo(() => {
    if (bioMode === 'pretrain') {
      const years = Array.from(
        new Set([...sampleEfficiencyByYear.map((r) => r.year), ...peakTrainingPowerByYear.map((r) => r.year)])
      ).sort((a, b) => a - b)
      return years.map((yr) => {
        const tok = sampleEfficiencyByYear.find((r) => r.year === yr)
        const mw = peakTrainingPowerByYear.find((r) => r.year === yr)
        return {
          year: yr,
          max_tokens_t: tok?.maxTokensT ?? null,
          ratio_vs_100m_words_x: tok?.ratioVs100MTokensX ?? null,
          ratio_vs_1b_words_x: tok?.ratioVs1BTokensX ?? null,
          max_power_mw: mw?.maxPowerMw ?? null,
          ratio_vs_20w_brain_x: mw?.ratioVs20WBrainX ?? null
        }
      })
    }
    return (
      [
        ['0.1', 'low01J'],
        ['0.5', 'mid05J'],
        ['2.0', 'high20J']
      ] as const
    ).map(([j, field]) => ({
      j_per_tok: Number(j),
      median_kj: inferenceEnergyProxy.medianRunEnergyKj[field],
      median_vs_36kj_brain_x: inferenceEnergyProxy.medianRatioVs30MinHumanBrainX[field],
      max_kj: inferenceEnergyProxy.maxRunEnergyKj[field],
      max_vs_36kj_brain_x: inferenceEnergyProxy.maxRatioVs30MinHumanBrainX[field]
    }))
  }, [bioMode, inferenceEnergyProxy, peakTrainingPowerByYear, sampleEfficiencyByYear])

  const activeField = jPerTok === '0.1' ? 'low01J' : jPerTok === '0.5' ? 'mid05J' : 'high20J'
  const activeMedX = inferenceEnergyProxy.medianRatioVs30MinHumanBrainX[activeField]
  const activeMaxX = inferenceEnergyProxy.maxRatioVs30MinHumanBrainX[activeField]
  const lastTok = sampleEfficiencyByYear[sampleEfficiencyByYear.length - 1]
  const lastMw = peakTrainingPowerByYear[peakTrainingPowerByYear.length - 1]

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2 border border-base-content/10 bg-base-200/75 px-3 py-1.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <div role="tablist" className="tabs tabs-box tabs-xs bg-base-300/70" aria-label="Biological baseline mode">
            <button
              type="button"
              role="tab"
              aria-selected={bioMode === 'pretrain'}
              className={`tab font-mono-tabular ${bioMode === 'pretrain' ? 'tab-active text-primary' : ''}`}
              onClick={() => updateBioMode('pretrain')}
            >
              Pre-Training
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={bioMode === 'inference'}
              className={`tab font-mono-tabular ${bioMode === 'inference' ? 'tab-active text-primary' : ''}`}
              onClick={() => updateBioMode('inference')}
            >
              Inference (n={inferenceEnergyProxy.nRuns})
            </button>
          </div>

          {bioMode === 'inference' && (
            <fieldset className="flex items-center gap-1 border-0 p-0" aria-label="Energy per token assumption">
              {J_PER_TOK_MODES.map((j) => (
                <button
                  key={j}
                  type="button"
                  aria-pressed={jPerTok === j}
                  onClick={() => updateJPerTok(j)}
                  className={`btn btn-xs font-mono-tabular ${jPerTok === j ? 'btn-outline border-warning/60 text-warning' : 'btn-ghost border border-base-content/15 text-base-content/65'}`}
                >
                  {j} J/t
                </button>
              ))}
            </fieldset>
          )}
        </div>

        <div className="font-mono-tabular text-[10px]">
          {bioMode === 'pretrain' ? (
            <span className="badge badge-outline badge-xs border-accent/40 text-accent">
              {lastTok?.maxTokensT.toFixed(0) ?? '—'}T tok · {lastMw?.maxPowerMw.toFixed(2) ?? '—'} MW vs{' '}
              {humanRef.brainPowerWatts}W
            </span>
          ) : (
            <span className="badge badge-outline badge-xs border-warning/40 text-warning">
              {jPerTok} J/t → med {activeMedX ?? '—'}× · max {activeMaxX ?? '—'}×
            </span>
          )}
        </div>
      </div>

      <HudChart
        title="Biological Efficiency Baseline (20 W Brain Reference)"
        subtitle={
          bioMode === 'pretrain'
            ? 'Log ratios · linguistic tokens vs 1B words · peak MW vs 20 W'
            : `Terminal-Bench agentic proxy vs 36 kJ (30-min 20 W brain) · n=${inferenceEnergyProxy.nRuns} runs`
        }
        option={option}
        heightPx={360}
        csvRows={csvRows}
        csvFilename={`ring1a-bio-baseline-${bioMode}.csv`}
        ariaLabel={`Log-scale biological efficiency comparison chart in ${bioMode} mode`}
        sourceBadge={bioMode === 'pretrain' ? 'compute' : 'terminal-bench'}
      />
    </div>
  )
}
