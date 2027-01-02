import { HudChart } from '@components/HudChart'
import type { MethodologyPayload } from '@data/builders/methodology'
import { HUD_FONT_FAMILY } from '@lib/echarts-theme'
import type { EChartsOption } from 'echarts'
import { useEffect, useMemo, useState } from 'react'
import {
  activeSecondsForCap,
  computeDefectDecayByPhase,
  computePhaseHoursFromSessions,
  unpackSessions
} from './methodology-engine'
import {
  COMPUTE_HERO_MODES,
  CORPUS_HERO_MODES,
  type ComputeHeroMode,
  type CorpusHeroMode,
  dispatchMethodologyCap,
  dispatchMethodologySection,
  GOV_HERO_MODES,
  type GovHeroMode,
  METHODOLOGY_SECTIONS,
  type MethodologySection,
  QA_HERO_MODES,
  type QaHeroMode,
  readUrlParam,
  TURN_GAP_CAPS,
  type TurnGapCap,
  writeUrlParam
} from './url-state'

interface MethodologyHeroDeckProps {
  readonly data: MethodologyPayload
}

const SECTION_LABELS: Readonly<Record<MethodologySection, string>> = {
  compute: 'Compute & Quota',
  corpus: 'Crawl, Sources & PRISMA',
  qa: 'QA & Convergence',
  governance: 'Governance & Velocity'
}

const COMPUTE_LABELS: Readonly<Record<ComputeHeroMode, string>> = {
  hours: 'Phase Hours',
  tokens: 'Tokens & Cache',
  quota: 'Hybrid Quota',
  tickdist: 'Tick Hist'
}

const CORPUS_LABELS: Readonly<Record<CorpusHeroMode, string>> = {
  cache: 'Raw Cache Ext',
  domains: 'Top 15 Domains',
  prisma: 'PRISMA Funnel',
  yield: 'DB/View Yield'
}

const QA_LABELS: Readonly<Record<QaHeroMode, string>> = {
  decay: 'Defect Decay',
  inventories: '5-State Cells',
  checks: 'Checks / Phase',
  severity: 'Severity Split'
}

const GOV_LABELS: Readonly<Record<GovHeroMode, string>> = {
  decisions: 'SPEC Matrix',
  concordance: 'Role Share',
  velocity: 'Session Track',
  commits: 'Phase Commits'
}

const monoAxis = {
  axisLabel: { color: '#a1a1aa', fontFamily: HUD_FONT_FAMILY, fontSize: 10 },
  axisLine: { lineStyle: { color: 'rgba(255,255,255,0.12)' } },
  splitLine: { lineStyle: { color: 'rgba(255,255,255,0.06)' } }
}

export const MethodologyHeroDeck = ({ data }: MethodologyHeroDeckProps) => {
  const [section, setSection] = useState<MethodologySection>('compute')
  const [cap, setCap] = useState<TurnGapCap>('180')
  const [computeMode, setComputeMode] = useState<ComputeHeroMode>('hours')
  const [corpusMode, setCorpusMode] = useState<CorpusHeroMode>('cache')
  const [qaMode, setQaMode] = useState<QaHeroMode>('decay')
  const [govMode, setGovMode] = useState<GovHeroMode>('decisions')

  const sessions = useMemo(() => unpackSessions(data), [data])
  const p12Metrics = useMemo(
    () =>
      data.phaseMetrics
        .filter((m) => m.freezeTag === data.meta.freezeTag)
        .sort((a, b) => a.phaseNumber - b.phaseNumber),
    [data.phaseMetrics, data.meta.freezeTag]
  )
  const phaseHours = useMemo(() => computePhaseHoursFromSessions(sessions, cap), [sessions, cap])
  const decaySeries = useMemo(() => computeDefectDecayByPhase(data.qualityAudits), [data.qualityAudits])

  useEffect(() => {
    const sync = (): void => {
      const p = new URLSearchParams(window.location.search)
      setSection(readUrlParam(p, 'section', METHODOLOGY_SECTIONS, 'compute'))
      setCap(readUrlParam(p, 'cap', TURN_GAP_CAPS, '180'))
      setComputeMode(readUrlParam(p, 'computeHero', COMPUTE_HERO_MODES, 'hours'))
      setCorpusMode(readUrlParam(p, 'corpusHero', CORPUS_HERO_MODES, 'cache'))
      setQaMode(readUrlParam(p, 'qaHero', QA_HERO_MODES, 'decay'))
      setGovMode(readUrlParam(p, 'govHero', GOV_HERO_MODES, 'decisions'))
    }
    sync()
    document.addEventListener('astro:page-load', sync)
    return () => document.removeEventListener('astro:page-load', sync)
  }, [])

  const { option, title, subtitle, sourceBadge } = useMemo((): {
    option: EChartsOption
    title: string
    subtitle: string
    sourceBadge: string
  } => {
    if (section === 'compute') {
      if (computeMode === 'hours') {
        return {
          title: `Active Agentic Hours by Phase (cap ${cap}s)`,
          subtitle: `Stacked plan, implement, convergence, red-team, checkpoint, overhead · n=${sessions.length} sessions`,
          sourceBadge: 'v_methodology_sessions',
          option: {
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            legend: { top: 4, textStyle: { color: '#a1a1aa', fontSize: 10, fontFamily: HUD_FONT_FAMILY } },
            grid: { left: 50, right: 20, top: 40, bottom: 38 },
            xAxis: { type: 'category', data: phaseHours.map((r) => `P${r.phase}`), ...monoAxis },
            yAxis: { type: 'value', name: 'h', ...monoAxis },
            series: [
              { name: 'Plan', type: 'bar', stack: 'h', data: phaseHours.map((r) => r.planH) },
              { name: 'Implement', type: 'bar', stack: 'h', data: phaseHours.map((r) => r.implH) },
              { name: 'Convergence', type: 'bar', stack: 'h', data: phaseHours.map((r) => r.convH) },
              { name: 'Red-Team', type: 'bar', stack: 'h', data: phaseHours.map((r) => r.rtH) },
              { name: 'Checkpoint', type: 'bar', stack: 'h', data: phaseHours.map((r) => r.cpH) },
              { name: 'Overhead', type: 'bar', stack: 'h', data: phaseHours.map((r) => r.overH) }
            ]
          }
        }
      }
      if (computeMode === 'tokens') {
        return {
          title: 'Token Footprint by Phase (Millions)',
          subtitle: `Fresh input vs cached read (log-scaled comparability) and output · P0–P12`,
          sourceBadge: 'v_methodology_phase_metrics',
          option: {
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            legend: { top: 4, textStyle: { color: '#a1a1aa', fontSize: 10, fontFamily: HUD_FONT_FAMILY } },
            grid: { left: 58, right: 20, top: 40, bottom: 38 },
            xAxis: { type: 'category', data: p12Metrics.map((m) => `P${m.phaseNumber}`), ...monoAxis },
            yAxis: { type: 'value', name: 'M tok', ...monoAxis },
            series: [
              {
                name: 'Input (M)',
                type: 'bar',
                data: p12Metrics.map((m) => Number((m.inputTokens / 1e6).toFixed(2)))
              },
              {
                name: 'Cache Read (M)',
                type: 'bar',
                data: p12Metrics.map((m) => Number((m.cacheReadTokens / 1e6).toFixed(2)))
              },
              {
                name: 'Output (M)',
                type: 'bar',
                data: p12Metrics.map((m) => Number((m.outputTokens / 1e6).toFixed(2)))
              }
            ]
          }
        }
      }
      if (computeMode === 'quota') {
        return {
          title: 'Hybrid Weekly Quota Equivalent by Phase (%)',
          subtitle: 'Observed gate deltas (P9.06+) stacked with calibrated 2-factor equivalents (P0–P9.05)',
          sourceBadge: 'quota-log + 2f OLS',
          option: {
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            legend: { top: 4, textStyle: { color: '#a1a1aa', fontSize: 10, fontFamily: HUD_FONT_FAMILY } },
            grid: { left: 52, right: 20, top: 40, bottom: 38 },
            xAxis: { type: 'category', data: p12Metrics.map((m) => `P${m.phaseNumber}`), ...monoAxis },
            yAxis: { type: 'value', name: '% wk', ...monoAxis },
            series: [
              {
                name: 'Observed Gate Δ (%)',
                type: 'bar',
                stack: 'q',
                itemStyle: { color: '#34d399' },
                data: p12Metrics.map((m) => m.quotaObservedPct)
              },
              {
                name: 'Calibrated 2F Est (%)',
                type: 'bar',
                stack: 'q',
                itemStyle: { color: '#fbbf24' },
                data: p12Metrics.map((m) => m.quotaEstimatedPct)
              }
            ]
          }
        }
      }
      const bins = ['0–5m', '5–10m', '10–15m', '15–20m', '20–30m', '30m+']
      const binIdx = (min: number): number =>
        min < 5 ? 0 : min < 10 ? 1 : min < 15 ? 2 : min < 20 ? 3 : min < 30 ? 4 : 5
      const countA = [0, 0, 0, 0, 0, 0]
      const countB = [0, 0, 0, 0, 0, 0]
      for (const s of sessions) {
        if (!s.isProductive) continue
        const m = activeSecondsForCap(s, cap) / 60
        const i = binIdx(m)
        if (s.tickRole === 'tick_a_plan') countA[i] = (countA[i] ?? 0) + 1
        else if (s.tickRole === 'tick_b_implement') countB[i] = (countB[i] ?? 0) + 1
      }
      return {
        title: `Tick A vs Tick B Duration Histogram (cap ${cap}s)`,
        subtitle: 'Completed productive ticks binned by active agentic minutes',
        sourceBadge: 'v_methodology_sessions',
        option: {
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          legend: { top: 4, textStyle: { color: '#a1a1aa', fontSize: 10, fontFamily: HUD_FONT_FAMILY } },
          grid: { left: 48, right: 20, top: 40, bottom: 38 },
          xAxis: { type: 'category', data: bins, ...monoAxis },
          yAxis: { type: 'value', name: 'ticks', ...monoAxis },
          series: [
            { name: 'Tick A (plan)', type: 'bar', data: countA },
            { name: 'Tick B (impl)', type: 'bar', data: countB }
          ]
        }
      }
    }

    if (section === 'corpus') {
      const p1 = data.opsSnapshot.pillar_1_crawl_cache
      const p2 = data.opsSnapshot.pillar_2_web_sources
      const p3 = data.opsSnapshot.pillar_3_prisma_yield
      if (corpusMode === 'cache') {
        return {
          title: 'Raw Crawl Cache by File Extension',
          subtitle: `${p1.provider_count} providers · ${p1.raw_files_total.toLocaleString('en-US')} files · ${(p1.raw_bytes_total / 1e9).toFixed(2)} GB`,
          sourceBadge: 'ops-snapshots.json',
          option: {
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            grid: { left: 60, right: 24, top: 28, bottom: 42 },
            xAxis: { type: 'category', data: p1.extension_counts.map((e) => e.ext), ...monoAxis },
            yAxis: { type: 'value', name: 'files', ...monoAxis },
            series: [
              {
                name: 'Files',
                type: 'bar',
                itemStyle: { color: '#22d3ee' },
                data: p1.extension_counts.map((e) => e.count)
              }
            ]
          }
        }
      }
      if (corpusMode === 'domains') {
        const rev = [...p2.top_domains].reverse()
        return {
          title: 'Top 15 Primary Web Domains (Domain-Only Aggregates)',
          subtitle: `${p2.unique_domains} unique domains · ${p2.total_sources.toLocaleString('en-US')} sources · zero raw URLs`,
          sourceBadge: 'ops-snapshots.json',
          option: {
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            grid: { left: 165, right: 28, top: 20, bottom: 32 },
            xAxis: { type: 'value', ...monoAxis },
            yAxis: { type: 'category', data: rev.map((d) => d.domain), ...monoAxis },
            series: [{ name: 'Sources', type: 'bar', itemStyle: { color: '#34d399' }, data: rev.map((d) => d.count) }]
          }
        }
      }
      if (corpusMode === 'prisma') {
        return {
          title: 'PRISMA-AI Screening Funnel',
          subtitle: `${p3.prisma_sweeps} sweeps across ${p3.unique_databases} unique upstream databases`,
          sourceBadge: 'prisma_logs',
          option: {
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            grid: { left: 72, right: 24, top: 28, bottom: 38 },
            xAxis: { type: 'category', data: ['Identified', 'Screened', 'Included', 'Dedup Removed'], ...monoAxis },
            yAxis: { type: 'value', ...monoAxis },
            series: [
              {
                name: 'Records',
                type: 'bar',
                itemStyle: { color: '#a78bfa' },
                data: [p3.records_identified, p3.records_screened, p3.records_included, p3.records_deduplicated]
              }
            ]
          }
        }
      }
      return {
        title: 'Canonical Artifact Yield (MB)',
        subtitle: `SQLite ${p3.populated_tables}/${p3.registered_tables} tables · ${p3.sql_views}/${p3.json_views} views · ${p3.dist_parquet_files} Parquet`,
        sourceBadge: 'ops-snapshots.json',
        option: {
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          grid: { left: 60, right: 24, top: 28, bottom: 42 },
          xAxis: {
            type: 'category',
            data: ['dist/views', 'SQLite DB', 'content/sources', 'content/ dossiers', 'Parquet'],
            ...monoAxis
          },
          yAxis: { type: 'value', name: 'MB', ...monoAxis },
          series: [
            {
              name: 'MB',
              type: 'bar',
              itemStyle: { color: '#fbbf24' },
              data: [
                Number((p3.dist_views_bytes / 1e6).toFixed(2)),
                Number((p3.dist_sqlite_bytes / 1e6).toFixed(2)),
                Number((p2.local_md_bytes / 1e6).toFixed(2)),
                Number((p3.content_non_sources_bytes / 1e6).toFixed(2)),
                Number((p3.dist_parquet_bytes / 1e6).toFixed(2))
              ]
            }
          ]
        }
      }
    }

    if (section === 'qa') {
      const p5 = data.opsSnapshot.pillar_5_qa_convergence
      if (qaMode === 'decay') {
        const rtRows = data.qualityAudits.filter((a) => a.kind === 'redteam_round')
        return {
          title: 'Red-Team Defect-Decay Curve Across Phases 2–11',
          subtitle: `${p5.redteam_rounds} rounds · ${p5.defects_fixed}/${p5.defects_found} fixed · 0 remaining gaps`,
          sourceBadge: 'v_methodology_quality_audits',
          option: {
            tooltip: { trigger: 'axis' },
            legend: { top: 4, textStyle: { color: '#a1a1aa', fontSize: 10, fontFamily: HUD_FONT_FAMILY } },
            grid: { left: 48, right: 20, top: 40, bottom: 44 },
            xAxis: {
              type: 'category',
              data: rtRows.map((a) => `P${a.phase}R${a.roundOrWave}`),
              axisLabel: { color: '#a1a1aa', fontFamily: HUD_FONT_FAMILY, fontSize: 9, rotate: 45 },
              axisLine: monoAxis.axisLine
            },
            yAxis: { type: 'value', name: 'defects', ...monoAxis },
            series: [
              {
                name: 'Found',
                type: 'line',
                smooth: false,
                itemStyle: { color: '#fb7185' },
                data: rtRows.map((a) => a.found)
              },
              {
                name: 'Fixed',
                type: 'bar',
                itemStyle: { color: 'rgba(52,211,153,0.45)' },
                data: rtRows.map((a) => a.fixed)
              }
            ]
          }
        }
      }
      if (qaMode === 'inventories') {
        const cwRows = data.qualityAudits.filter((a) => a.kind === 'convergence_wave').sort((a, b) => a.phase - b.phase)
        return {
          title: 'Zero-Gap Epistemic Inventories (Cells Audited)',
          subtitle: `${p5.inventories_count} inventories · ${p5.cells_audited.toLocaleString('en-US')} total cells · ${p5.unfilled_gaps} unfilled_gap`,
          sourceBadge: 'v_methodology_quality_audits',
          option: {
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            grid: { left: 62, right: 20, top: 28, bottom: 38 },
            xAxis: { type: 'category', data: cwRows.map((a) => `P${a.phase}`), ...monoAxis },
            yAxis: { type: 'value', name: 'cells', ...monoAxis },
            series: [
              { name: 'Cells', type: 'bar', itemStyle: { color: '#22d3ee' }, data: cwRows.map((a) => a.checksOrCells) }
            ]
          }
        }
      }
      if (qaMode === 'checks') {
        return {
          title: 'Hostile Audit Checks Executed per Phase',
          subtitle: `${p5.redteam_checks_run} total checks across ${p5.redteam_rounds} red-team rounds`,
          sourceBadge: 'v_methodology_quality_audits',
          option: {
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            grid: { left: 50, right: 20, top: 28, bottom: 38 },
            xAxis: { type: 'category', data: decaySeries.map((d) => `P${d.phase}`), ...monoAxis },
            yAxis: { type: 'value', name: 'checks', ...monoAxis },
            series: [
              {
                name: 'Checks',
                type: 'bar',
                itemStyle: { color: '#a78bfa' },
                data: decaySeries.map((d) => d.checksRun)
              }
            ]
          }
        }
      }
      return {
        title: 'Defect Severity Split by Phase (HIGH vs MED/LOW)',
        subtitle: `Includes ${p5.unitemized_historical_defects} unitemized P2-R3 historical defects in MED/LOW`,
        sourceBadge: 'v_methodology_quality_audits',
        option: {
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          legend: { top: 4, textStyle: { color: '#a1a1aa', fontSize: 10, fontFamily: HUD_FONT_FAMILY } },
          grid: { left: 48, right: 20, top: 40, bottom: 38 },
          xAxis: { type: 'category', data: decaySeries.map((d) => `P${d.phase}`), ...monoAxis },
          yAxis: { type: 'value', name: 'defects', ...monoAxis },
          series: [
            {
              name: 'HIGH / CRIT',
              type: 'bar',
              stack: 's',
              itemStyle: { color: '#fb7185' },
              data: decaySeries.map((d) => d.criticalHigh)
            },
            {
              name: 'MED / LOW (+unitemized)',
              type: 'bar',
              stack: 's',
              itemStyle: { color: '#fbbf24' },
              data: decaySeries.map((d) => d.mediumLow)
            }
          ]
        }
      }
    }

    // Governance & Velocity
    if (govMode === 'decisions') {
      const cats = Object.entries(data.auditRollup.decisionsSummary.byCategory).sort((a, b) => b[1] - a[1])
      return {
        title: 'Curated SPEC v1.0.0–v1.10.4 Decisions by Category',
        subtitle: `${data.decisions.length} decisions spanning 7/7 categories and 4/4 initiators`,
        sourceBadge: 'methodology_decisions',
        option: {
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          grid: { left: 175, right: 24, top: 24, bottom: 32 },
          xAxis: { type: 'value', minInterval: 1, ...monoAxis },
          yAxis: { type: 'category', data: cats.map((c) => c[0]), ...monoAxis },
          series: [{ name: 'Count', type: 'bar', itemStyle: { color: '#a78bfa' }, data: cats.map((c) => c[1]) }]
        }
      }
    }
    if (govMode === 'concordance') {
      const roleCounts = new Map<string, number>()
      for (const s of sessions) roleCounts.set(s.tickRole, (roleCounts.get(s.tickRole) ?? 0) + 1)
      const items = [...roleCounts.entries()].sort((a, b) => b[1] - a[1])
      return {
        title: 'Session Distribution by Tick Role',
        subtitle: `${sessions.length} total hashed sessions (Tick A / Tick B / Checkpoints / Ops)`,
        sourceBadge: 'v_methodology_sessions',
        option: {
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          grid: { left: 145, right: 24, top: 24, bottom: 32 },
          xAxis: { type: 'value', ...monoAxis },
          yAxis: { type: 'category', data: items.map((i) => i[0]), ...monoAxis },
          series: [{ name: 'Sessions', type: 'bar', itemStyle: { color: '#22d3ee' }, data: items.map((i) => i[1]) }]
        }
      }
    }
    if (govMode === 'velocity') {
      const trackCounts = new Map<string, number>()
      for (const s of sessions) trackCounts.set(s.trackType, (trackCounts.get(s.trackType) ?? 0) + 1)
      const items = [...trackCounts.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .reverse()
      return {
        title: 'Top Autonomous Runner Track Types',
        subtitle: 'Completed and overhead ticks grouped by track_type',
        sourceBadge: 'v_methodology_sessions',
        option: {
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          grid: { left: 170, right: 24, top: 24, bottom: 32 },
          xAxis: { type: 'value', ...monoAxis },
          yAxis: { type: 'category', data: items.map((i) => i[0]), ...monoAxis },
          series: [{ name: 'Ticks', type: 'bar', itemStyle: { color: '#34d399' }, data: items.map((i) => i[1]) }]
        }
      }
    }
    const commitsByPhase = new Map<number, number>()
    for (const s of sessions) {
      if (s.phase !== null) commitsByPhase.set(s.phase, (commitsByPhase.get(s.phase) ?? 0) + s.commits)
    }
    const cEntries = [...commitsByPhase.entries()].sort((a, b) => a[0] - b[0])
    return {
      title: 'Session-Recorded Runner Commits by Phase',
      subtitle: `${data.opsSnapshot.pillar_6_runner_velocity.local_git_commits} total local Git commits · ${data.opsSnapshot.pillar_6_runner_velocity.outbox_html_count} HTML outbox digests`,
      sourceBadge: 'ops-snapshots.json',
      option: {
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
        grid: { left: 48, right: 24, top: 28, bottom: 38 },
        xAxis: { type: 'category', data: cEntries.map((c) => `P${c[0]}`), ...monoAxis },
        yAxis: { type: 'value', name: 'commits', ...monoAxis },
        series: [{ name: 'Commits', type: 'bar', itemStyle: { color: '#fbbf24' }, data: cEntries.map((c) => c[1]) }]
      }
    }
  }, [section, computeMode, corpusMode, qaMode, govMode, cap, sessions, p12Metrics, phaseHours, decaySeries, data])

  return (
    <section className="flex flex-col gap-3">
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-2 border border-base-content/10 bg-base-200/85 px-3 py-1.5 lg:flex-nowrap">
        <div
          className="tabs tabs-box tabs-xs flex-nowrap bg-base-300/70"
          role="tablist"
          aria-label="Lens 15 telemetry pillars"
        >
          {METHODOLOGY_SECTIONS.map((sec) => (
            <button
              key={sec}
              type="button"
              role="tab"
              aria-selected={section === sec}
              onClick={() => {
                setSection(sec)
                writeUrlParam('section', sec, 'compute')
                dispatchMethodologySection(sec)
              }}
              className={`tab font-mono-tabular shrink-0 whitespace-nowrap ${section === sec ? 'tab-active text-primary' : 'text-base-content/65'}`}
            >
              {SECTION_LABELS[sec]}
            </button>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {section === 'compute' && (
            <select
              aria-label="Turn-gap active-time cap"
              className="select select-xs select-bordered font-mono-tabular bg-base-300 pr-8 text-xs"
              value={cap}
              onChange={(e) => {
                const next = e.target.value as (typeof TURN_GAP_CAPS)[number]
                setCap(next)
                writeUrlParam('cap', next, '180')
                dispatchMethodologyCap(next)
              }}
            >
              {TURN_GAP_CAPS.map((c) => (
                <option key={c} value={c}>
                  Cap: {c}s
                </option>
              ))}
            </select>
          )}

          {section === 'compute' && (
            <select
              aria-label="Select compute chart view"
              className="select select-xs select-bordered font-mono-tabular bg-base-300 pr-8 text-xs"
              value={computeMode}
              onChange={(e) => {
                const next = e.target.value as ComputeHeroMode
                setComputeMode(next)
                writeUrlParam('computeHero', next, 'hours')
              }}
            >
              {COMPUTE_HERO_MODES.map((m) => (
                <option key={m} value={m}>
                  {COMPUTE_LABELS[m]}
                </option>
              ))}
            </select>
          )}

          {section === 'corpus' && (
            <select
              aria-label="Select corpus chart view"
              className="select select-xs select-bordered font-mono-tabular bg-base-300 pr-8 text-xs"
              value={corpusMode}
              onChange={(e) => {
                const next = e.target.value as CorpusHeroMode
                setCorpusMode(next)
                writeUrlParam('corpusHero', next, 'cache')
              }}
            >
              {CORPUS_HERO_MODES.map((m) => (
                <option key={m} value={m}>
                  {CORPUS_LABELS[m]}
                </option>
              ))}
            </select>
          )}

          {section === 'qa' && (
            <select
              aria-label="Select QA chart view"
              className="select select-xs select-bordered font-mono-tabular bg-base-300 pr-8 text-xs"
              value={qaMode}
              onChange={(e) => {
                const next = e.target.value as QaHeroMode
                setQaMode(next)
                writeUrlParam('qaHero', next, 'decay')
              }}
            >
              {QA_HERO_MODES.map((m) => (
                <option key={m} value={m}>
                  {QA_LABELS[m]}
                </option>
              ))}
            </select>
          )}

          {section === 'governance' && (
            <select
              aria-label="Select governance chart view"
              className="select select-xs select-bordered font-mono-tabular bg-base-300 pr-8 text-xs"
              value={govMode}
              onChange={(e) => {
                const next = e.target.value as GovHeroMode
                setGovMode(next)
                writeUrlParam('govHero', next, 'decisions')
              }}
            >
              {GOV_HERO_MODES.map((m) => (
                <option key={m} value={m}>
                  {GOV_LABELS[m]}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      <HudChart
        option={option}
        heightPx={420}
        title={title}
        subtitle={subtitle}
        ariaLabel={title}
        sourceBadge={sourceBadge}
      />
    </section>
  )
}
