import { HudChart } from '@components/HudChart'
import type { TrajectoriesPayload } from '@data/builders/trajectories'
import type { CsvPrimitive } from '@lib/csv-export'
import type { EChartsOption } from 'echarts'
import { useEffect, useMemo, useState } from 'react'
import {
  humanizeToken,
  unpackBaselineDivergences,
  unpackBlockers,
  unpackDeltaHypePairs,
  unpackHoldout,
  unpackRctChasm,
  unpackRegimeForecasts
} from './trajectories-engine'
import {
  AUD_HERO_MODES,
  type AudHeroMode,
  BLK_HERO_MODES,
  type BlkHeroMode,
  dispatchTrajectoriesSectionChange,
  FC_HERO_MODES,
  type FcHeroMode,
  readUrlParam,
  SEC_HERO_MODES,
  type SecHeroMode,
  TRAJ_SECTIONS,
  type TrajSection,
  writeUrlParam
} from './url-state'

interface TrajectoriesHeroDeckProps {
  readonly data: TrajectoriesPayload
}

const RING_COLORS: Readonly<Record<string, string>> = {
  '1': '#22d3ee',
  '1-2': '#38bdf8',
  '2': '#fbbf24',
  '2B': '#34d399',
  '2C': '#94a3b8',
  '2D': '#fbbf24',
  '2C-2D': '#fbbf24',
  '2-3': '#a78bfa',
  '3': '#a78bfa',
  '3B': '#a78bfa',
  '3C': '#22d3ee',
  '3D': '#fb7185',
  '3C-3D': '#fb7185'
}

const REGIME_LABELS: Readonly<Record<string, string>> = {
  'regime-a-fast-rsi': 'A · Fast RSI',
  'regime-b-jagged-tool-ai': 'B · Jagged Tool',
  'regime-c-multi-wave-scurves': 'C · Multi-Wave',
  'regime-d-physical-institutional-saturation': 'D · Saturation',
  'regime-e-bubble-reset-digestion': 'E · Reset'
}

export const TrajectoriesHeroDeck = ({ data }: TrajectoriesHeroDeckProps) => {
  const [section, setSection] = useState<TrajSection>('blockers')
  const [blkHero, setBlkHero] = useState<BlkHeroMode>('severity')
  const [secHero, setSecHero] = useState<SecHeroMode>('matrix')
  const [audHero, setAudHero] = useState<AudHeroMode>('deltahype')
  const [fcHero, setFcHero] = useState<FcHeroMode>('brier')

  useEffect(() => {
    const syncFromUrl = (): void => {
      const params = new URLSearchParams(window.location.search)
      setSection(readUrlParam(params, 'section', TRAJ_SECTIONS, 'blockers'))
      setBlkHero(readUrlParam(params, 'blkHero', BLK_HERO_MODES, 'severity'))
      setSecHero(readUrlParam(params, 'secHero', SEC_HERO_MODES, 'matrix'))
      setAudHero(readUrlParam(params, 'audHero', AUD_HERO_MODES, 'deltahype'))
      setFcHero(readUrlParam(params, 'fcHero', FC_HERO_MODES, 'brier'))
    }
    syncFromUrl()
    document.addEventListener('astro:page-load', syncFromUrl)
    return () => {
      document.removeEventListener('astro:page-load', syncFromUrl)
    }
  }, [])

  const blockers = useMemo(
    () => unpackBlockers(data.blockersRegimes.blockers, data.dicts),
    [data.blockersRegimes.blockers, data.dicts]
  )
  const regimeForecasts = useMemo(
    () => unpackRegimeForecasts(data.blockersRegimes.regimeForecasts, data.dicts),
    [data.blockersRegimes.regimeForecasts, data.dicts]
  )
  const deltaPairs = useMemo(
    () => unpackDeltaHypePairs(data.audits.deltaHypePairs, data.dicts),
    [data.audits.deltaHypePairs, data.dicts]
  )
  const holdout = useMemo(() => unpackHoldout(data.audits.holdout), [data.audits.holdout])
  const rctChasm = useMemo(() => unpackRctChasm(data.audits.rctChasm), [data.audits.rctChasm])
  const divergences = useMemo(
    () => unpackBaselineDivergences(data.forecasts.divergences, data.dicts),
    [data.forecasts.divergences, data.dicts]
  )

  const handleSectionSelect = (next: TrajSection): void => {
    setSection(next)
    writeUrlParam('section', next, 'blockers')
    dispatchTrajectoriesSectionChange(next)
  }

  const { option, title, subtitle, sourceBadge, csvRows, csvName } = useMemo<{
    option: EChartsOption
    title: string
    subtitle: string
    sourceBadge: string
    csvRows: Record<string, CsvPrimitive>[]
    csvName: string
  }>(() => {
    if (section === 'blockers') {
      if (blkHero === 'regimes') {
        const regimeIds = data.blockersRegimes.regimes.map((r) => r.id)
        const p2030 = regimeIds.map((id) => {
          const row = regimeForecasts.find(
            (f) =>
              f.forecasterType === 'ai_research_preregistered' && f.resolutionDate === '2030-12-31' && f.regimeId === id
          )
          return Number(((row?.probability ?? 0) * 100).toFixed(1))
        })
        const p2040 = regimeIds.map((id) => {
          const row = regimeForecasts.find(
            (f) =>
              f.forecasterType === 'ai_research_preregistered' && f.resolutionDate === '2040-12-31' && f.regimeId === id
          )
          return Number(((row?.probability ?? 0) * 100).toFixed(1))
        })
        const s2030 = data.blockersRegimes.regimeSimplices.find((s) => s.resolutionDate === '2030-12-31')
        const s2040 = data.blockersRegimes.regimeSimplices.find((s) => s.resolutionDate === '2040-12-31')
        const metaculus = regimeForecasts.find((f) => f.forecastId === 'fcst-mc-384-parity-2040')
        return {
          title: '5-Regime Probability Simplex (2030 vs 2040)',
          subtitle: `Sum=100% · H=${s2030?.shannonEntropyBits ?? 2.1673}/${s2040?.shannonEntropyBits ?? 2.259} bits · Metaculus #384=${((metaculus?.probability ?? 0.98) * 100).toFixed(0)}%.`,
          sourceBadge: 'v_forecast_scorecard',
          csvName: 'trajectories-regime-simplex.csv',
          csvRows: regimeIds.map((id, i) => ({
            regime_id: id,
            prob_2030_pct: p2030[i] ?? 0,
            prob_2040_pct: p2040[i] ?? 0
          })),
          option: {
            animationDuration: 240,
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            legend: { top: 4, right: 12 },
            grid: { left: 48, right: 20, top: 44, bottom: 38 },
            xAxis: { type: 'category', data: regimeIds.map((id) => REGIME_LABELS[id] ?? id) },
            yAxis: { type: 'value', name: 'Prob (%)', max: 40 },
            series: [
              { name: '2030 Prior', type: 'bar', data: p2030, itemStyle: { color: '#22d3ee' } },
              { name: '2040 Prior', type: 'bar', data: p2040, itemStyle: { color: '#a78bfa' } }
            ]
          }
        }
      }
      if (blkHero === 'horizons') {
        const buckets = data.blockersRegimes.horizonCounts
        return {
          title: '174-Forecast Horizon Distribution',
          subtitle: '26 retrospective external baselines vs 148 prospective (106 preregistered · 0 resolved).',
          sourceBadge: 'v_forecast_scorecard',
          csvName: 'trajectories-horizons.csv',
          csvRows: buckets.map((b) => ({
            bucket: b.bucket,
            total: b.total,
            preregistered: b.preregistered,
            external: b.total - b.preregistered,
            resolved: b.resolved
          })),
          option: {
            animationDuration: 240,
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            legend: { top: 4, right: 12 },
            grid: { left: 48, right: 20, top: 44, bottom: 42 },
            xAxis: { type: 'category', data: buckets.map((b) => humanizeToken(b.bucket)) },
            yAxis: { type: 'value', name: 'Forecasts' },
            series: [
              {
                name: 'Preregistered',
                type: 'bar',
                stack: 'h',
                data: buckets.map((b) => b.preregistered),
                itemStyle: { color: '#22d3ee' }
              },
              {
                name: 'External',
                type: 'bar',
                stack: 'h',
                data: buckets.map((b) => b.total - b.preregistered),
                itemStyle: { color: '#fbbf24' }
              }
            ]
          }
        }
      }
      const ordered = [...blockers].sort((a, b) => a.order - b.order)
      return {
        title: '13 Structural Bottlenecks by Severity & Ring',
        subtitle: '5 at 5/5 · 7 at 4/5 · 1 at 3/5 · bidirectional Bull/Bear triggers.',
        sourceBadge: 'blockers',
        csvName: 'trajectories-blockers.csv',
        csvRows: ordered.map((b) => ({
          order: b.order,
          id: b.id,
          name: b.name,
          ring: b.ring,
          severity: b.severity,
          fields: b.fieldCount,
          spofs: b.spofCount
        })),
        option: {
          animationDuration: 240,
          tooltip: {
            trigger: 'axis',
            axisPointer: { type: 'shadow' }
          },
          grid: { left: 195, right: 32, top: 18, bottom: 28 },
          xAxis: { type: 'value', min: 0, max: 5, interval: 1, name: 'Sev 1–5' },
          yAxis: {
            type: 'category',
            inverse: true,
            data: ordered.map((b) => `#${b.order} ${b.id.replace('blk/', '')}`),
            axisLabel: { fontSize: 10 }
          },
          series: [
            {
              name: 'Severity',
              type: 'bar',
              data: ordered.map((b) => ({
                value: b.severity,
                itemStyle: { color: RING_COLORS[b.ring] ?? '#94a3b8' }
              })),
              label: {
                show: true,
                position: 'right',
                formatter: (p: unknown) => {
                  const idx = (p as { dataIndex: number }).dataIndex
                  const item = ordered[idx]
                  return item ? `R${item.ring} · ${item.severity}/5` : ''
                },
                color: '#a1a1aa',
                fontSize: 9,
                fontFamily: 'JetBrains Mono'
              }
            }
          ]
        }
      }
    }

    if (section === 'security') {
      if (secHero === 'incidents') {
        const pillars = data.security.pillarSummary
        return {
          title: 'Confirmed Real-World Incidents vs Total Audits (6 Pillars)',
          subtitle: '19 prod incidents (Cyber 7, Agentic 5, Weights 4, ID 3) · 0 CBRN/Align/Mil.',
          sourceBadge: 'v_security_threat_audits',
          csvName: 'trajectories-security-incidents.csv',
          csvRows: pillars.map((p) => ({
            pillar: p.pillarId,
            audits: p.totalAudits,
            incidents: p.incidentCount,
            unsolved: p.unsolvedCount,
            null_sha: p.nullShaCount
          })),
          option: {
            animationDuration: 240,
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            legend: { top: 4, right: 12 },
            grid: { left: 48, right: 20, top: 44, bottom: 48 },
            xAxis: {
              type: 'category',
              data: pillars.map((p) => p.label.replace(/^P\d\s/, `P${p.pillarId[1]} `)),
              axisLabel: { fontSize: 10, rotate: 12 }
            },
            yAxis: { type: 'value', name: 'Count' },
            series: [
              {
                name: 'Total Audits',
                type: 'bar',
                data: pillars.map((p) => p.totalAudits),
                itemStyle: { color: '#38bdf8' }
              },
              {
                name: 'Unsolved Arch.',
                type: 'bar',
                data: pillars.map((p) => p.unsolvedCount),
                itemStyle: { color: '#fbbf24' }
              },
              {
                name: 'Prod Incidents',
                type: 'bar',
                data: pillars.map((p) => p.incidentCount),
                itemStyle: { color: '#fb7185' }
              }
            ]
          }
        }
      }
      if (secHero === 'models') {
        const hb = data.security.harmBench
        const ctrl = data.security.aiControl
        return {
          title: 'HarmBench Refusal & AI Control Safety Retention',
          subtitle: 'Openness refusal gap (L0 85.7% vs L1 59.5%/L2 61.9%) · CoT+5% defer = 98.1%.',
          sourceBadge: 'analyze:weights / alignment',
          csvName: 'trajectories-security-models.csv',
          csvRows: [
            ...hb.map((h) => ({ group: 'HarmBench', label: h.opennessLevel, pct: h.meanRefusalPct, n: h.n })),
            ...ctrl.map((c) => ({ group: 'AI Control', label: c.scenarioId, pct: c.pZeroCatastrophePct, n: null }))
          ],
          option: {
            animationDuration: 240,
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            grid: { left: 50, right: 24, top: 32, bottom: 60 },
            xAxis: {
              type: 'category',
              data: [
                ...hb.map((h) => `HB ${h.opennessLevel.slice(0, 2)} (n=${h.n})`),
                ...ctrl.map((c) => c.scenarioId.replaceAll('_', ' ').slice(0, 18))
              ],
              axisLabel: { fontSize: 9, rotate: 20 }
            },
            yAxis: { type: 'value', name: 'Rate (%)', min: 0, max: 100 },
            series: [
              {
                name: 'Refusal / Zero-Catastrophe %',
                type: 'bar',
                data: [
                  ...hb.map((h) => ({ value: h.meanRefusalPct, itemStyle: { color: '#22d3ee' } })),
                  ...ctrl.map((c) => ({ value: c.pZeroCatastrophePct, itemStyle: { color: '#34d399' } }))
                ]
              }
            ]
          }
        }
      }
      const dm = data.security.domainMaturityMatrix
      return {
        title: '181 Security Audits: 8 Domains × 4 Countermeasure Maturities',
        subtitle: '41 unsolved · 95 partial · 22 sandbox · 23 hardened · 6 honest null SHAs.',
        sourceBadge: 'v_security_threat_audits',
        csvName: 'trajectories-security-matrix.csv',
        csvRows: dm.map((d) => ({
          domain: d.domain,
          pillar: d.pillarId,
          total: d.total,
          unsolved: d.unsolved,
          partial: d.partial,
          sandbox: d.sandbox,
          hardened: d.hardened,
          incidents: d.incidents,
          null_sha: d.nullSha
        })),
        option: {
          animationDuration: 240,
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          legend: { top: 4, right: 12 },
          grid: { left: 175, right: 24, top: 40, bottom: 28 },
          xAxis: { type: 'value', name: 'Audits' },
          yAxis: {
            type: 'category',
            inverse: true,
            data: dm.map((d) => humanizeToken(d.domain)),
            axisLabel: { fontSize: 10 }
          },
          series: [
            {
              name: 'Unsolved',
              type: 'bar',
              stack: 'm',
              data: dm.map((d) => d.unsolved),
              itemStyle: { color: '#fb7185' }
            },
            {
              name: 'Partial',
              type: 'bar',
              stack: 'm',
              data: dm.map((d) => d.partial),
              itemStyle: { color: '#fbbf24' }
            },
            {
              name: 'Sandbox',
              type: 'bar',
              stack: 'm',
              data: dm.map((d) => d.sandbox),
              itemStyle: { color: '#38bdf8' }
            },
            {
              name: 'Hardened',
              type: 'bar',
              stack: 'm',
              data: dm.map((d) => d.hardened),
              itemStyle: { color: '#34d399' }
            }
          ]
        }
      }
    }

    if (section === 'audits') {
      if (audHero === 'filedrawer') {
        const labs = data.audits.fileDrawerLabs
        return {
          title: 'File-Drawer Selective Reporting Asymmetry (Frontier 5)',
          subtitle: 'Mean percentile: self-reported minus omitted (≥2024, ≥5 evals) · ingestion confounder applies.',
          sourceBadge: 'audit-claims',
          csvName: 'trajectories-file-drawer.csv',
          csvRows: labs.map((l) => ({
            org_id: l.orgId,
            cohort_models: l.cohortModels,
            coverage_pct: l.modelSelfReportCoveragePct,
            sr_pct: l.meanIndPercentileOnSelfReported,
            omitted_pct: l.meanIndPercentileOnOmitted,
            asymmetry_pp: l.percentileAsymmetryPp
          })),
          option: {
            animationDuration: 240,
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            legend: { top: 4, right: 12 },
            grid: { left: 48, right: 20, top: 44, bottom: 34 },
            xAxis: { type: 'category', data: labs.map((l) => l.orgId) },
            yAxis: { type: 'value', name: 'pp / %' },
            series: [
              {
                name: 'Self-Reported %ile',
                type: 'bar',
                data: labs.map((l) => l.meanIndPercentileOnSelfReported),
                itemStyle: { color: '#22d3ee' }
              },
              {
                name: 'Omitted %ile',
                type: 'bar',
                data: labs.map((l) => l.meanIndPercentileOnOmitted),
                itemStyle: { color: '#94a3b8' }
              },
              {
                name: 'Asymmetry (pp)',
                type: 'line',
                data: labs.map((l) => l.percentileAsymmetryPp),
                itemStyle: { color: '#fb7185' }
              }
            ]
          }
        }
      }
      if (audHero === 'holdout') {
        return {
          title: 'Matched-Model Holdout & Harder-Version Drops (5 Transitions)',
          subtitle: 'Mean Δpp on identical models · −12.14pp (SWE) to −55.37pp (Terminal-Bench 2→4).',
          sourceBadge: 'audit-claims',
          csvName: 'trajectories-holdout-drops.csv',
          csvRows: holdout.map((h) => ({
            transition: h.transitionId,
            label: h.label,
            matched_n: h.matchedModelCount,
            mean_delta_pp: h.meanDeltaPp,
            median_delta_pp: h.medianDeltaPp,
            worst_drop_pp: h.worstDropPp,
            worst_model: h.worstModelId
          })),
          option: {
            animationDuration: 240,
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            legend: { top: 4, right: 12 },
            grid: { left: 52, right: 20, top: 44, bottom: 48 },
            xAxis: {
              type: 'category',
              data: holdout.map((h) => `${h.label} (n=${h.matchedModelCount})`),
              axisLabel: { fontSize: 9, rotate: 12 }
            },
            yAxis: { type: 'value', name: 'Δ pp' },
            series: [
              {
                name: 'Mean Δpp',
                type: 'bar',
                data: holdout.map((h) => h.meanDeltaPp),
                itemStyle: { color: '#fbbf24' }
              },
              {
                name: 'Worst Δpp',
                type: 'bar',
                data: holdout.map((h) => h.worstDropPp),
                itemStyle: { color: '#fb7185' }
              }
            ]
          }
        }
      }
      if (audHero === 'chasm') {
        return {
          title: '8 Benchmark Ceilings vs Human Baselines',
          subtitle: 'Saturated closed benchmarks contrast with 0/13 autonomous Tier-4 discoveries.',
          sourceBadge: 'analyze:rcts',
          csvName: 'trajectories-benchmark-chasm.csv',
          csvRows: rctChasm.map((c) => ({
            benchmark_id: c.benchmarkId,
            name: c.benchmarkName,
            status: c.saturationStatus,
            max_score: c.maxScore,
            human_baseline: c.humanBaseline,
            obs: c.evalObsCount,
            paired_pillar: c.pairedPillar
          })),
          option: {
            animationDuration: 240,
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            legend: { top: 4, right: 12 },
            grid: { left: 48, right: 20, top: 44, bottom: 48 },
            xAxis: {
              type: 'category',
              data: rctChasm.map((c) => c.benchmarkName),
              axisLabel: { fontSize: 9, rotate: 16 }
            },
            yAxis: { type: 'value', name: 'Score (%)', max: 105 },
            series: [
              {
                name: 'Max Model Score',
                type: 'bar',
                data: rctChasm.map((c) => c.maxScore),
                itemStyle: { color: '#22d3ee' }
              },
              {
                name: 'Human Baseline',
                type: 'bar',
                data: rctChasm.map((c) => c.humanBaseline),
                itemStyle: { color: '#34d399' }
              }
            ]
          }
        }
      }
      const thirdPartyPts = deltaPairs
        .filter((p) => p.isThirdPartyScaffold)
        .map((p) => [p.independentAvg, p.selfReportedMax, p.modelId, p.benchmarkId, p.deltaMaxPp])
      const firstPartyPts = deltaPairs
        .filter((p) => !p.isThirdPartyScaffold)
        .map((p) => [p.independentAvg, p.selfReportedMax, p.modelId, p.benchmarkId, p.deltaMaxPp])
      return {
        title: 'Exact-Version Δ_hype Scatter (144 Valid Pairs)',
        subtitle: `${data.meta.deltaHypeThirdPartyScaffoldCount} 3P scaffolds vs ${data.meta.deltaHypeFirstPartyCount} 1P reports · ${data.meta.deltaHypeQuarantinedMcqCount} MCQ quarantined.`,
        sourceBadge: 'audit-claims',
        csvName: 'trajectories-delta-hype.csv',
        csvRows: deltaPairs.map((p) => ({
          org: p.orgId,
          model: p.modelId,
          benchmark: p.benchmarkId,
          version: p.benchmarkVersion,
          self_max: p.selfReportedMax,
          ind_avg: p.independentAvg,
          delta_pp: p.deltaMaxPp,
          third_party_scaffold: p.isThirdPartyScaffold
        })),
        option: {
          animationDuration: 220,
          tooltip: {
            trigger: 'item',
            formatter: (params: unknown) => {
              const d = (params as { data: [number, number, string, string, number] }).data
              if (!d) return ''
              return `${d[2]}<br/>${d[3]}<br/>Ind: ${d[0]}% · SR: ${d[1]}% · Δ: ${d[4] > 0 ? '+' : ''}${d[4]}pp`
            }
          },
          legend: { top: 4, right: 12 },
          grid: { left: 52, right: 24, top: 44, bottom: 40 },
          xAxis: { type: 'value', name: 'Independent Avg (%)', min: 0, max: 100 },
          yAxis: { type: 'value', name: 'Self-Reported Max (%)', min: 0, max: 100 },
          series: [
            {
              name: `3P Scaffolds (${thirdPartyPts.length})`,
              type: 'scatter',
              symbolSize: 7,
              data: thirdPartyPts,
              itemStyle: { color: '#fbbf24', opacity: 0.78 }
            },
            {
              name: `1P / Lab Reports (${firstPartyPts.length})`,
              type: 'scatter',
              symbolSize: 8,
              data: firstPartyPts,
              itemStyle: { color: '#fb7185', opacity: 0.9 }
            },
            {
              name: 'Parity (y = x)',
              type: 'line',
              showSymbol: false,
              data: [
                [0, 0],
                [100, 100]
              ],
              lineStyle: { color: '#94a3b8', type: 'dashed', width: 1 }
            }
          ]
        }
      }
    }

    if (fcHero === 'murphy' && data.forecasts.murphyExact) {
      const m = data.forecasts.murphyExact
      return {
        title: 'Murphy (1973) Exact Reliability Diagram (n=26 Resolved)',
        subtitle: `BS=${m.meanBrier.toFixed(4)} = REL ${m.reliability.toFixed(4)} − RES ${m.resolution.toFixed(4)} + UNC ${m.uncertainty.toFixed(4)} (res=0).`,
        sourceBadge: 'score-forecasts',
        csvName: 'trajectories-murphy-exact.csv',
        csvRows: m.bins.map((b) => ({
          bin: b.binLabel,
          count: b.count,
          mean_forecast: b.meanForecast,
          observed_rate: b.observedRate
        })),
        option: {
          animationDuration: 240,
          tooltip: { trigger: 'item' },
          legend: { top: 4, right: 12 },
          grid: { left: 52, right: 24, top: 44, bottom: 40 },
          xAxis: { type: 'value', name: 'Mean Forecast p', min: 0, max: 1 },
          yAxis: { type: 'value', name: 'Observed Rate', min: 0, max: 1 },
          series: [
            {
              name: 'Observed vs Forecast',
              type: 'scatter',
              symbolSize: (val: unknown) => {
                const c = (val as [number, number, number])[2] ?? 1
                return Math.min(28, 7 + c * 3.5)
              },
              data: m.bins.map((b) => [b.meanForecast, b.observedRate, b.count]),
              itemStyle: { color: '#22d3ee', opacity: 0.88 }
            },
            {
              name: 'Perfect Calibration',
              type: 'line',
              showSymbol: false,
              data: [
                [0, 0],
                [1, 1]
              ],
              lineStyle: { color: '#34d399', type: 'dashed', width: 1 }
            }
          ]
        }
      }
    }
    if (fcHero === 'divergence') {
      const sorted = [...divergences].sort((a, b) => a.deltaPreregMinusBaseline - b.deltaPreregMinusBaseline)
      return {
        title: '37 Paired Preregistered − Baseline Probability Divergences',
        subtitle: 'Matched on question_cluster_id · negative = preregistered prior more conservative.',
        sourceBadge: 'score-forecasts',
        csvName: 'trajectories-baseline-divergence.csv',
        csvRows: sorted.map((d) => ({
          cluster: d.clusterId,
          domain: d.forecastDomain,
          prereg_id: d.preregisteredForecastId,
          prereg_p: d.preregisteredProb,
          baseline_id: d.baselineForecastId,
          baseline_type: d.baselineForecasterType,
          baseline_p: d.baselineProb,
          delta: d.deltaPreregMinusBaseline
        })),
        option: {
          animationDuration: 240,
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          grid: { left: 48, right: 20, top: 24, bottom: 38 },
          xAxis: { type: 'category', data: sorted.map((d, i) => `#${i + 1} ${d.clusterId.slice(0, 12)}`), show: false },
          yAxis: { type: 'value', name: 'Δ p (prereg − base)' },
          series: [
            {
              name: 'Δ probability',
              type: 'bar',
              data: sorted.map((d) => ({
                value: d.deltaPreregMinusBaseline,
                itemStyle: { color: d.deltaPreregMinusBaseline < 0 ? '#22d3ee' : '#fbbf24' }
              }))
            }
          ]
        }
      }
    }
    if (fcHero === 'domains') {
      const doms = data.forecasts.byDomain
      return {
        title: '174 Forecasts Across All 12 Schema Domains',
        subtitle: '106 prospective preregistered (0 resolved) · 68 external baselines (26 resolved).',
        sourceBadge: 'v_forecast_scorecard',
        csvName: 'trajectories-forecast-domains.csv',
        csvRows: doms.map((d) => ({
          domain: d.forecastDomain,
          preregistered: d.preregisteredCount,
          external: d.externalBaselineCount,
          resolved: d.resolvedCount
        })),
        option: {
          animationDuration: 240,
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          legend: { top: 4, right: 12 },
          grid: { left: 200, right: 24, top: 40, bottom: 28 },
          xAxis: { type: 'value', name: 'Forecasts' },
          yAxis: {
            type: 'category',
            inverse: true,
            data: doms.map((d) => humanizeToken(d.forecastDomain)),
            axisLabel: { fontSize: 10 }
          },
          series: [
            {
              name: 'Preregistered',
              type: 'bar',
              stack: 'd',
              data: doms.map((d) => d.preregisteredCount),
              itemStyle: { color: '#22d3ee' }
            },
            {
              name: 'External',
              type: 'bar',
              stack: 'd',
              data: doms.map((d) => d.externalBaselineCount),
              itemStyle: { color: '#fbbf24' }
            },
            { name: 'Resolved', type: 'bar', data: doms.map((d) => d.resolvedCount), itemStyle: { color: '#34d399' } }
          ]
        }
      }
    }
    const resolvedTypes = data.forecasts.byForecasterType.filter((t) => t.resolvedCount > 0)
    return {
      title: 'Retrospective Brier & BSS Leaderboard (n=26 Resolved Only)',
      subtitle: 'Metaculus 0.043 (BSS +0.81) vs Econ 0.340 (−0.36) vs Lab 0.352 (−0.41).',
      sourceBadge: 'score-forecasts',
      csvName: 'trajectories-brier-leaderboard.csv',
      csvRows: data.forecasts.byForecasterType.map((t) => ({
        forecaster_type: t.forecasterType,
        total: t.count,
        resolved: t.resolvedCount,
        mean_brier: t.meanBrierResolved,
        mean_log_loss: t.meanLogLossResolved,
        bss: t.brierSkillScoreResolved
      })),
      option: {
        animationDuration: 240,
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
        legend: { top: 4, right: 12 },
        grid: { left: 52, right: 52, top: 44, bottom: 38 },
        xAxis: {
          type: 'category',
          data: resolvedTypes.map((t) => `${humanizeToken(t.forecasterType)} (n=${t.resolvedCount})`)
        },
        yAxis: [
          { type: 'value', name: 'Brier (lower better)', min: 0, max: 0.5 },
          { type: 'value', name: 'BSS', min: -0.6, max: 1 }
        ],
        series: [
          {
            name: 'Mean Brier',
            type: 'bar',
            data: resolvedTypes.map((t) => t.meanBrierResolved),
            itemStyle: { color: '#fb7185' }
          },
          {
            name: 'Brier Skill Score',
            type: 'bar',
            yAxisIndex: 1,
            data: resolvedTypes.map((t) => t.brierSkillScoreResolved),
            itemStyle: { color: '#34d399' }
          }
        ]
      }
    }
  }, [
    section,
    blkHero,
    secHero,
    audHero,
    fcHero,
    data,
    blockers,
    regimeForecasts,
    deltaPairs,
    holdout,
    rctChasm,
    divergences
  ])

  return (
    <section className="flex flex-col gap-3" aria-label="Ring 4 trajectories hero controls and chart">
      <div className="flex flex-wrap items-center justify-between gap-2 border border-base-content/10 bg-base-200/70 px-3 py-2">
        <div role="tablist" className="tabs tabs-box tabs-xs bg-base-300/70">
          {(
            [
              ['blockers', 'Blockers & Regimes'],
              ['security', 'AI Security Matrix'],
              ['audits', 'Claims & RCTs'],
              ['forecasts', 'Forecasts & Brier']
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={section === key}
              className={`tab font-mono-tabular text-[11px] ${section === key ? 'tab-active text-primary' : 'text-base-content/65'}`}
              onClick={() => handleSectionSelect(key)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {section === 'blockers' && (
            <div className="join">
              {(
                [
                  ['severity', '13 Blockers'],
                  ['regimes', '2030/40 Simplex'],
                  ['horizons', '5 Horizons']
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  className={`join-item btn btn-xs font-mono-tabular ${blkHero === key ? 'btn-error' : 'btn-ghost border border-base-content/15'}`}
                  onClick={() => {
                    setBlkHero(key)
                    writeUrlParam('blkHero', key, 'severity')
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          )}

          {section === 'security' && (
            <div className="join">
              {(
                [
                  ['matrix', '8×4 Matrix'],
                  ['incidents', '19 Incidents'],
                  ['models', 'HB & Control']
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  className={`join-item btn btn-xs font-mono-tabular ${secHero === key ? 'btn-warning' : 'btn-ghost border border-base-content/15'}`}
                  onClick={() => {
                    setSecHero(key)
                    writeUrlParam('secHero', key, 'matrix')
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          )}

          {section === 'audits' && (
            <div className="join">
              {(
                [
                  ['deltahype', 'Δ_hype (144)'],
                  ['filedrawer', 'File-Drawer'],
                  ['holdout', 'Holdouts (5)'],
                  ['chasm', 'Chasm (8)']
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  className={`join-item btn btn-xs font-mono-tabular ${audHero === key ? 'btn-info' : 'btn-ghost border border-base-content/15'}`}
                  onClick={() => {
                    setAudHero(key)
                    writeUrlParam('audHero', key, 'deltahype')
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          )}

          {section === 'forecasts' && (
            <div className="join">
              {(
                [
                  ['brier', 'Brier (n=26)'],
                  ['murphy', 'Murphy Exact'],
                  ['divergence', '37 Spreads'],
                  ['domains', '12 Domains']
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  className={`join-item btn btn-xs font-mono-tabular ${fcHero === key ? 'btn-accent' : 'btn-ghost border border-base-content/15'}`}
                  onClick={() => {
                    setFcHero(key)
                    writeUrlParam('fcHero', key, 'brier')
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <HudChart
        option={option}
        heightPx={400}
        title={title}
        subtitle={subtitle}
        sourceBadge={sourceBadge}
        ariaLabel={title}
        csvRows={csvRows}
        csvFilename={csvName}
      />
    </section>
  )
}
