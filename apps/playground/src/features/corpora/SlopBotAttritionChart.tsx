import { HudChart } from '@components/HudChart'
import type { CorporaPayload } from '@data/builders/corpora'
import type { CsvPrimitive } from '@lib/csv-export'
import type { EChartsOption } from 'echarts'
import { useEffect, useMemo, useState } from 'react'
import { type CorporaSlopView, readUrlParam, SLOP_VIEWS, writeUrlParam } from './url-state'

interface SlopBotAttritionChartProps {
  readonly data: CorporaPayload
}

type BotCadence = 'cf_monthly' | 'imperva_annual'
type QaCadence = 'monthly' | 'annual'

export const SlopBotAttritionChart = ({ data }: SlopBotAttritionChartProps) => {
  const [slopView, setSlopView] = useState<CorporaSlopView>('cc')
  const [botCadence, setBotCadence] = useState<BotCadence>('cf_monthly')
  const [qaCadence, setQaCadence] = useState<QaCadence>('monthly')

  useEffect(() => {
    const syncFromUrl = (): void => {
      const params = new URLSearchParams(window.location.search)
      setSlopView(readUrlParam(params, 'slopView', SLOP_VIEWS, 'cc'))
    }
    syncFromUrl()
    document.addEventListener('astro:page-load', syncFromUrl)
    return () => {
      document.removeEventListener('astro:page-load', syncFromUrl)
    }
  }, [])

  const option = useMemo<EChartsOption>(() => {
    if (slopView === 'bots') {
      if (botCadence === 'imperva_annual') {
        return {
          animationDuration: 260,
          legend: { top: 2, right: 10 },
          tooltip: { trigger: 'axis' },
          grid: { left: 48, right: 20, top: 56, bottom: 32 },
          xAxis: { type: 'category', data: data.botImperva.map((r) => r[0]) },
          yAxis: {
            type: 'value',
            min: 0,
            max: 70,
            name: '% Web Traffic',
            nameTextStyle: { color: '#a1a1aa', fontSize: 10 },
            axisLabel: { formatter: (v: number) => `${v}%` }
          },
          series: [
            {
              name: 'All Automated (Imperva)',
              type: 'line',
              symbolSize: 6,
              lineStyle: { color: '#fb7185', width: 2 },
              itemStyle: { color: '#fb7185' },
              data: data.botImperva.map((r) => r[1])
            },
            {
              name: 'Malicious Bad Bots',
              type: 'line',
              symbolSize: 6,
              lineStyle: { color: '#fbbf24', width: 2, type: 'dashed' },
              itemStyle: { color: '#fbbf24' },
              data: data.botImperva.map((r) => r[2])
            }
          ]
        }
      }

      const globalHtml = data.botSnapshots.cfHtmlGlobalDec2026Pct
      return {
        animationDuration: 260,
        legend: { top: 2, right: 10 },
        tooltip: { trigger: 'axis' },
        grid: { left: 48, right: 20, top: 56, bottom: 32 },
        xAxis: { type: 'category', data: data.botCfMonthly.map((r) => r[0]) },
        yAxis: {
          type: 'value',
          min: 15,
          max: 68,
          name: '% Requests',
          nameTextStyle: { color: '#a1a1aa', fontSize: 10 },
          axisLabel: { formatter: (v: number) => `${v}%` }
        },
        series: [
          {
            name: 'HTML Fixed-Cohort Bots',
            type: 'line',
            symbolSize: 6,
            lineStyle: { color: '#fb7185', width: 2 },
            itemStyle: { color: '#fb7185' },
            data: data.botCfMonthly.map((r) => r[1]),
            markLine:
              globalHtml !== null
                ? {
                    silent: true,
                    symbol: 'none',
                    lineStyle: { color: '#fbbf24', type: 'dashed', width: 1.5 },
                    label: {
                      formatter: `Dec-26 Global HTML: ${globalHtml.toFixed(2)}%`,
                      color: '#fbbf24',
                      fontSize: 9,
                      position: 'insideEndTop'
                    },
                    data: [{ yAxis: globalHtml }]
                  }
                : undefined
          },
          {
            name: 'All-HTTP Fixed-Cohort Bots',
            type: 'line',
            symbolSize: 6,
            lineStyle: { color: '#22d3ee', width: 2 },
            itemStyle: { color: '#22d3ee' },
            data: data.botCfMonthly.map((r) => r[2])
          }
        ]
      }
    }

    if (slopView === 'qa') {
      if (qaCadence === 'annual') {
        const years = [...new Set(data.qaAnnual.map((r) => r[0]))].sort()
        const seSegs = data.dicts.qaSegs.filter((s) => s !== 'github')
        const segColors: Readonly<Record<string, string>> = {
          stackoverflow: '#fb7185',
          'security.stackexchange': '#fbbf24',
          'math.stackexchange': '#22d3ee',
          'physics.stackexchange': '#a78bfa',
          'cooking.stackexchange': '#34d399'
        }
        return {
          animationDuration: 260,
          legend: { top: 2, type: 'scroll', textStyle: { fontSize: 10 } },
          tooltip: { trigger: 'axis' },
          grid: { left: 48, right: 20, top: 56, bottom: 32 },
          xAxis: { type: 'category', data: years },
          yAxis: {
            type: 'value',
            name: 'Index (2022=100)',
            nameTextStyle: { color: '#a1a1aa', fontSize: 10 }
          },
          series: seSegs.map((seg) => {
            const segIdx = data.dicts.qaSegs.indexOf(seg)
            const map = new Map(data.qaAnnual.filter((r) => r[1] === segIdx).map((r) => [r[0], r[3]]))
            return {
              name: seg.replace('.stackexchange', '.SE'),
              type: 'line',
              symbolSize: 5,
              lineStyle: { color: segColors[seg] ?? '#94a3b8', width: 2 },
              itemStyle: { color: segColors[seg] ?? '#94a3b8' },
              data: years.map((y) => map.get(y) ?? null)
            }
          })
        }
      }

      return {
        animationDuration: 260,
        tooltip: {
          trigger: 'axis',
          formatter: (raw: unknown) => {
            const arr = Array.isArray(raw) ? raw : [raw]
            const first = arr[0] as { dataIndex?: number } | undefined
            const row = first?.dataIndex !== undefined ? data.qaMonthly[first.dataIndex] : undefined
            if (!row) return ''
            return [
              `<strong>${row[0]}</strong>`,
              `Questions: ${row[1]?.toLocaleString('en-US') ?? '—'}`,
              `Answers: ${row[2]?.toLocaleString('en-US') ?? '—'}`,
              `Index (2022-10=100): ${row[3]?.toFixed(2) ?? '—'}`
            ].join('<br/>')
          }
        },
        grid: { left: 56, right: 18, top: 32, bottom: 36 },
        xAxis: {
          type: 'category',
          data: data.qaMonthly.map((r) => r[0]),
          axisLabel: { interval: 17, fontSize: 10 }
        },
        yAxis: {
          type: 'value',
          name: 'Questions / mo',
          nameTextStyle: { color: '#a1a1aa', fontSize: 10 },
          axisLabel: { formatter: (v: number) => `${(v / 1000).toFixed(0)}k` }
        },
        series: [
          {
            name: 'SO Monthly Questions',
            type: 'line',
            showSymbol: false,
            lineStyle: { color: '#fb7185', width: 2 },
            areaStyle: { color: 'rgba(251, 113, 133, 0.14)' },
            data: data.qaMonthly.map((r) => r[1]),
            markLine: {
              silent: true,
              symbol: 'none',
              lineStyle: { color: '#22d3ee', type: 'dashed', width: 1 },
              label: { formatter: 'ChatGPT (2022-11)', color: '#22d3ee', fontSize: 9, position: 'insideEndTop' },
              data: [{ xAxis: '2022-11' }]
            }
          }
        ]
      }
    }

    if (slopView === 'graying') {
      const traj = data.slopSim.trajectory
      return {
        animationDuration: 260,
        legend: { top: 2, type: 'scroll', textStyle: { fontSize: 10 } },
        tooltip: { trigger: 'axis' },
        grid: { left: 52, right: 20, top: 56, bottom: 38 },
        xAxis: {
          type: 'category',
          name: 'Gen t',
          nameLocation: 'middle',
          nameGap: 22,
          data: traj.map((r) => String(r[0]))
        },
        yAxis: {
          type: 'log',
          min: 0.4,
          name: 'MSE (log)',
          nameTextStyle: { color: '#a1a1aa', fontSize: 10 }
        },
        series: [
          {
            name: 'Model Graying (Decay)',
            type: 'line',
            showSymbol: false,
            lineStyle: { color: '#fb7185', width: 2.2 },
            data: traj.map((r) => r[4])
          },
          {
            name: 'Shumailov (Replace)',
            type: 'line',
            showSymbol: false,
            lineStyle: { color: '#fbbf24', width: 2, type: 'dashed' },
            data: traj.map((r) => r[1])
          },
          {
            name: 'Gerstgrasser (Accum)',
            type: 'line',
            showSymbol: false,
            lineStyle: { color: '#38bdf8', width: 2 },
            data: traj.map((r) => r[2]),
            markLine: {
              silent: true,
              symbol: 'none',
              lineStyle: { color: 'rgba(56,189,248,0.45)', type: 'dotted' },
              label: {
                formatter: `π²/6 = ${data.slopSim.gerstgrasserAsymptote}`,
                color: '#38bdf8',
                fontSize: 9,
                position: 'insideEndBottom'
              },
              data: [{ yAxis: data.slopSim.gerstgrasserAsymptote }]
            }
          },
          {
            name: 'Verified Fresh Telemetry',
            type: 'line',
            showSymbol: false,
            lineStyle: { color: '#34d399', width: 2.2 },
            data: traj.map((r) => r[5])
          }
        ]
      }
    }

    // Default: 'cc' Common Crawl 131 crawls
    return {
      animationDuration: 260,
      legend: { top: 2, type: 'scroll', textStyle: { fontSize: 10 } },
      tooltip: { trigger: 'axis' },
      grid: { left: 48, right: 20, top: 56, bottom: 36 },
      xAxis: {
        type: 'category',
        data: data.commonCrawl.map((r) => r[1].slice(0, 7)),
        axisLabel: { interval: 18, fontSize: 10 }
      },
      yAxis: {
        type: 'value',
        min: 0,
        max: 100,
        name: '%',
        nameTextStyle: { color: '#a1a1aa', fontSize: 10 },
        axisLabel: { formatter: (v: number) => `${v}%` }
      },
      series: [
        {
          name: 'Fetch Success %',
          type: 'line',
          showSymbol: false,
          lineStyle: { color: '#34d399', width: 2 },
          data: data.commonCrawl.map((r) => r[6]),
          markLine: {
            silent: true,
            symbol: 'none',
            lineStyle: { color: '#fb7185', type: 'dashed', width: 1 },
            label: {
              formatter: 'Clean-Room Cut (2022-11)',
              color: '#fb7185',
              fontSize: 9,
              position: 'insideStartBottom',
              backgroundColor: 'rgba(10,10,10,0.9)',
              padding: [2, 5],
              borderRadius: 0
            },
            data: [{ xAxis: '2022-11' }]
          }
        },
        {
          name: 'English Share %',
          type: 'line',
          showSymbol: false,
          lineStyle: { color: '#22d3ee', width: 1.8 },
          data: data.commonCrawl.map((r) => r[9])
        },
        {
          name: 'Fetch Skipped %',
          type: 'line',
          showSymbol: false,
          lineStyle: { color: '#fbbf24', width: 1.6 },
          data: data.commonCrawl.map((r) => r[8])
        },
        {
          name: 'Fetch Denied %',
          type: 'line',
          showSymbol: false,
          lineStyle: { color: '#fb7185', width: 1.6 },
          data: data.commonCrawl.map((r) => r[7])
        }
      ]
    }
  }, [botCadence, data, qaCadence, slopView])

  const csvRows = useMemo<Record<string, CsvPrimitive>[]>(() => {
    if (slopView === 'bots') {
      return botCadence === 'imperva_annual'
        ? data.botImperva.map((r) => ({ year: r[0], all_automated_pct: r[1], bad_bot_pct: r[2] }))
        : data.botCfMonthly.map((r) => ({ month: r[0], html_cohort_pct: r[1], all_http_cohort_pct: r[2] }))
    }
    if (slopView === 'qa') {
      return qaCadence === 'annual'
        ? data.qaAnnual.map((r) => ({
            year: r[0],
            segment: data.dicts.qaSegs[r[1]] ?? 'unknown',
            questions: r[2],
            index_2022_100: r[3],
            github_new_repos: r[4]
          }))
        : data.qaMonthly.map((r) => ({
            month: r[0],
            questions: r[1],
            answers: r[2],
            index_2022_10_eq_100: r[3]
          }))
    }
    if (slopView === 'graying') {
      return data.slopSim.trajectory.map((r) => ({
        gen: r[0],
        shumailov_mse: r[1],
        gerstgrasser_mse: r[2],
        frozen_cleanroom_mse: r[3],
        decaying_graying_mse: r[4],
        verified_fresh_mse: r[5]
      }))
    }
    return data.commonCrawl.map((r) => ({
      crawl_id: r[0],
      crawl_date: r[1],
      pre_2022: r[2],
      pages_m: r[3],
      digests_m: r[4],
      cumul_digests_b: r[5],
      fetch_success_pct: r[6],
      fetch_denied_pct: r[7],
      fetch_skipped_pct: r[8],
      eng_share_pct: r[9],
      post_2022_digest_share_pct: r[10]
    }))
  }, [botCadence, data, qaCadence, slopView])

  const c2pa = data.botSnapshots.c2paLatest
  const slop = data.botSnapshots.slopModality
  const protoRobots = data.botSnapshots.protocolsNov2026.find((p) => p.protocol === 'robots-txt')
  const protoSignals = data.botSnapshots.protocolsNov2026.find((p) => p.protocol === 'content-signals')
  const protoMcp = data.botSnapshots.protocolsNov2026.find((p) => p.protocol === 'mcp-server-card')

  const subtitle =
    slopView === 'bots'
      ? botCadence === 'cf_monthly'
        ? `CF 2026 monthly fixed cohort vs 59.75% Dec global HTML (cadence-isolated).`
        : `Imperva 2018–2025 annual automated web traffic (37.9% → 53.0%).`
      : slopView === 'qa'
        ? qaCadence === 'monthly'
          ? `SO monthly 2015–2026: ${data.meta.soMonthlyCollapsePct}% (105,740 → 714) · quarterly excluded.`
          : `5-site SE index (2022=100) · GitHub repos +${data.meta.githubGrowth2022To2026Pct}% (33.3M→95.7M).`
        : slopView === 'graying'
          ? `t=20 MSE: Graying 99.25 vs Verified 0.58 (${data.slopSim.grayingToVerifiedRatioAtFinal}×) · Gerstgrasser < 1.6449.`
          : `${data.meta.commonCrawlCount} crawls (${data.meta.commonCrawlPre2022Count} pre-2022 clean-room) · 31.22% post-2022 digests.`

  return (
    <div className="flex flex-col gap-2">
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-2 border border-base-content/10 bg-base-200/85 px-3 py-1.5 lg:flex-nowrap">
        <div role="tablist" className="tabs tabs-box tabs-xs flex-nowrap bg-base-300/70" aria-label="Slop and bot view">
          {(
            [
              ['cc', 'CC (131)'],
              ['bots', 'Bots'],
              ['qa', 'Q&A Collapse'],
              ['graying', 'Model Graying']
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={slopView === key}
              className={`tab font-mono-tabular shrink-0 whitespace-nowrap ${slopView === key ? 'tab-active text-primary' : ''}`}
              onClick={() => {
                setSlopView(key)
                writeUrlParam('slopView', key, 'cc')
              }}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {slopView === 'bots' && (
            <select
              aria-label="Bot telemetry cadence"
              value={botCadence}
              onChange={(e) => setBotCadence(e.target.value as 'cf_monthly' | 'imperva_annual')}
              className="select select-xs select-bordered font-mono-tabular bg-base-300 pr-8 text-xs"
            >
              <option value="cf_monthly">CF Monthly</option>
              <option value="imperva_annual">Imperva Annual</option>
            </select>
          )}
          {slopView === 'qa' && (
            <select
              aria-label="Q&A collapse cadence"
              value={qaCadence}
              onChange={(e) => setQaCadence(e.target.value as 'monthly' | 'annual')}
              className="select select-xs select-bordered font-mono-tabular bg-base-300 pr-8 text-xs"
            >
              <option value="monthly">SO Monthly (143)</option>
              <option value="annual">5-Site Annual</option>
            </select>
          )}
        </div>
      </div>

      <HudChart
        option={option}
        heightPx={360}
        title="Open-Web Enclosure, Bot Traffic, Q&A Collapse & Model Graying"
        subtitle={subtitle}
        sourceBadge={
          slopView === 'cc'
            ? 'v_common_crawl_attrition'
            : slopView === 'bots'
              ? 'v_bot_internet_telemetry'
              : slopView === 'qa'
                ? 'v_human_qa_collapse'
                : 'slop-dynamics.ts'
        }
        ariaLabel="Common Crawl attrition, bot traffic shares, Stack Overflow collapse, and Model Graying MSE dynamics"
        csvRows={csvRows}
        csvFilename={`corpora-slop-${slopView}.csv`}
      />

      <div className="font-mono-tabular flex flex-wrap items-center gap-1.5 text-[10px] text-base-content/70">
        <span className="badge badge-outline badge-xs border-base-content/20">
          C2PA: {data.botSnapshots.c2paSeries[2]?.[1] ?? 29}→
          {data.botSnapshots.c2paSeries[data.botSnapshots.c2paSeries.length - 1]?.[1] ?? 442} ·{' '}
          {c2pa.l2HardwareGenerators}/{c2pa.activeGenerators} ({c2pa.l2SharePct}%) L2
        </span>
        <span className="badge badge-outline badge-xs border-info/35 text-info">
          robots {protoRobots?.allSitesPct}% · Signals {protoSignals?.allSitesPct}% · MCP {protoMcp?.allSitesPct}%
        </span>
        <span className="badge badge-outline badge-xs border-warning/35 text-warning">
          Ahrefs {slop.ahrefsAnyAiPct}% any-AI vs {slop.ahrefsPureAiPct}% pure
        </span>
        <span className="badge badge-outline badge-xs border-error/35 text-error">
          Pew CTR {slop.pewOrganicNoAioPct}%→{slop.pewOrganicWithAioPct}% ({slop.pewInlineAioCtrPct}% inline)
        </span>
      </div>
    </div>
  )
}
