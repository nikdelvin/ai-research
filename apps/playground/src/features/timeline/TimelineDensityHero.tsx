import { HudChart } from '@components/HudChart'
import type { TimelinePayload } from '@data/builders/timeline'
import type { CsvPrimitive } from '@lib/csv-export'
import { HUD_FONT_FAMILY } from '@lib/echarts-theme'
import type { ECElementEvent, EChartsOption } from 'echarts'
import { useEffect, useMemo, useState } from 'react'
import { formatCompactNumber } from './timeline-engine'
import {
  readFreeTextParam,
  readUrlParam,
  TIMELINE_METRICS,
  TIMELINE_WINDOWS,
  type TimelineMetricMode,
  type TimelineWindowMode,
  writeUrlParam
} from './url-state'

interface TimelineDensityHeroProps {
  readonly data: TimelinePayload
}

interface ChartBucket {
  readonly label: string
  readonly yearParam: string
  readonly openCard: number
  readonly digest: number
  readonly total: number
  readonly shaVerified: number
  readonly shaPct: number
  readonly citations: number
}

export const TimelineDensityHero = ({ data }: TimelineDensityHeroProps) => {
  const [windowMode, setWindowMode] = useState<TimelineWindowMode>('modern')
  const [metric, setMetric] = useState<TimelineMetricMode>('count')
  const [selectedYear, setSelectedYear] = useState<string>('')

  useEffect(() => {
    const syncFromUrl = (): void => {
      const params = new URLSearchParams(window.location.search)
      setWindowMode(readUrlParam(params, 'window', TIMELINE_WINDOWS, 'modern'))
      setMetric(readUrlParam(params, 'metric', TIMELINE_METRICS, 'count'))
      setSelectedYear(readFreeTextParam(params, 'year', ''))
    }
    const onYearSelected = (event: Event): void => {
      const detail = (event as CustomEvent<{ year?: string }>).detail
      if (detail && typeof detail.year === 'string') {
        setSelectedYear(detail.year)
      }
    }

    syncFromUrl()
    document.addEventListener('astro:page-load', syncFromUrl)
    window.addEventListener('timeline:select-year', onYearSelected)
    return () => {
      document.removeEventListener('astro:page-load', syncFromUrl)
      window.removeEventListener('timeline:select-year', onYearSelected)
    }
  }, [])

  const buckets = useMemo<ChartBucket[]>(() => {
    if (windowMode === 'all') {
      return data.yearSeries.map((y) => ({
        label: String(y.year),
        yearParam: String(y.year),
        openCard: y.openCard,
        digest: y.digest,
        total: y.total,
        shaVerified: y.shaVerified,
        shaPct: y.total > 0 ? Number(((y.shaVerified / y.total) * 100).toFixed(1)) : 0,
        citations: y.citations
      }))
    }

    const pre = { openCard: 0, digest: 0, total: 0, shaVerified: 0, citations: 0 }
    const modern: ChartBucket[] = []
    for (const y of data.yearSeries) {
      if (y.year < 2017) {
        pre.openCard += y.openCard
        pre.digest += y.digest
        pre.total += y.total
        pre.shaVerified += y.shaVerified
        pre.citations += y.citations
      } else {
        modern.push({
          label: String(y.year),
          yearParam: String(y.year),
          openCard: y.openCard,
          digest: y.digest,
          total: y.total,
          shaVerified: y.shaVerified,
          shaPct: y.total > 0 ? Number(((y.shaVerified / y.total) * 100).toFixed(1)) : 0,
          citations: y.citations
        })
      }
    }

    return [
      {
        label: 'Pre-2017',
        yearParam: 'pre-2017',
        openCard: pre.openCard,
        digest: pre.digest,
        total: pre.total,
        shaVerified: pre.shaVerified,
        shaPct: pre.total > 0 ? Number(((pre.shaVerified / pre.total) * 100).toFixed(1)) : 0,
        citations: pre.citations
      },
      ...modern
    ]
  }, [data.yearSeries, windowMode])

  const epochMarkLines = useMemo(() => {
    const labels = new Set(buckets.map((b) => b.label))
    return data.eras
      .map((era) => {
        const key = String(era.startYear)
        if (!labels.has(key)) return null
        return {
          xAxis: key,
          name: era.shortLabel,
          label: {
            formatter: era.shortLabel,
            color: '#22d3ee',
            fontFamily: HUD_FONT_FAMILY,
            fontSize: 10,
            position: 'insideEndTop' as const
          },
          lineStyle: {
            color: 'rgba(34, 211, 238, 0.35)',
            type: 'dashed' as const,
            width: 1
          }
        }
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)
  }, [buckets, data.eras])

  const option = useMemo<EChartsOption>(() => {
    const xLabels = buckets.map((b) => b.label)

    if (metric === 'citations') {
      return {
        animationDuration: 280,
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'shadow' },
          formatter: (raw: unknown) => {
            const arr = Array.isArray(raw) ? raw : [raw]
            const first = arr[0] as { dataIndex?: number } | undefined
            const bucket = first?.dataIndex !== undefined ? buckets[first.dataIndex] : undefined
            if (!bucket) return ''
            return [
              `<strong>${bucket.label}</strong>`,
              `Citations: ${bucket.citations.toLocaleString('en-US')}`,
              `Sources: ${bucket.total.toLocaleString('en-US')}`,
              `SHA-256: ${bucket.shaPct.toFixed(1)}%`,
              '<span style="color:#a1a1aa">Click bar to cross-filter reader</span>'
            ].join('<br/>')
          }
        },
        grid: { left: 56, right: 20, top: 36, bottom: windowMode === 'all' ? 48 : 32 },
        xAxis: {
          type: 'category',
          data: xLabels,
          axisLabel: {
            interval: windowMode === 'all' ? 'auto' : 0,
            rotate: windowMode === 'all' ? 45 : 0
          }
        },
        yAxis: {
          type: 'value',
          name: 'Citations',
          nameTextStyle: { color: '#a1a1aa', fontSize: 10 },
          axisLabel: { formatter: (v: number) => formatCompactNumber(v) }
        },
        series: [
          {
            name: 'Cumulative citations',
            type: 'bar',
            data: buckets.map((b) => ({
              value: b.citations,
              itemStyle: {
                color: selectedYear === b.yearParam ? '#22d3ee' : '#fbbf24',
                opacity: selectedYear && selectedYear !== b.yearParam ? 0.35 : 0.9
              }
            })),
            markLine: { silent: true, symbol: 'none', data: epochMarkLines }
          }
        ]
      }
    }

    if (metric === 'sha') {
      return {
        animationDuration: 280,
        tooltip: {
          trigger: 'axis',
          formatter: (raw: unknown) => {
            const arr = Array.isArray(raw) ? raw : [raw]
            const first = arr[0] as { dataIndex?: number } | undefined
            const bucket = first?.dataIndex !== undefined ? buckets[first.dataIndex] : undefined
            if (!bucket) return ''
            return [
              `<strong>${bucket.label}</strong>`,
              `SHA-256 rate: ${bucket.shaPct.toFixed(1)}%`,
              `Verified: ${bucket.shaVerified.toLocaleString('en-US')} / ${bucket.total.toLocaleString('en-US')}`,
              `Null (WAF/403): ${(bucket.total - bucket.shaVerified).toLocaleString('en-US')}`
            ].join('<br/>')
          }
        },
        grid: { left: 52, right: 20, top: 36, bottom: windowMode === 'all' ? 48 : 32 },
        xAxis: {
          type: 'category',
          data: xLabels,
          axisLabel: {
            interval: windowMode === 'all' ? 'auto' : 0,
            rotate: windowMode === 'all' ? 45 : 0
          }
        },
        yAxis: {
          type: 'value',
          min: 0,
          max: 100,
          name: 'SHA %',
          nameTextStyle: { color: '#a1a1aa', fontSize: 10 },
          axisLabel: { formatter: (v: number) => `${v}%` }
        },
        series: [
          {
            name: 'SHA-256 verified (%)',
            type: 'line',
            showSymbol: windowMode !== 'all',
            symbolSize: 6,
            lineStyle: { color: '#34d399', width: 2 },
            itemStyle: { color: '#34d399' },
            areaStyle: { color: 'rgba(52, 211, 153, 0.12)' },
            data: buckets.map((b) => b.shaPct),
            markLine: { silent: true, symbol: 'none', data: epochMarkLines }
          }
        ]
      }
    }

    return {
      animationDuration: 280,
      legend: { top: 4, right: 10 },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (raw: unknown) => {
          const arr = Array.isArray(raw) ? raw : [raw]
          const first = arr[0] as { dataIndex?: number } | undefined
          const bucket = first?.dataIndex !== undefined ? buckets[first.dataIndex] : undefined
          if (!bucket) return ''
          return [
            `<strong>${bucket.label}</strong>`,
            `Total sources: ${bucket.total.toLocaleString('en-US')}`,
            `Metadata digests: ${bucket.digest.toLocaleString('en-US')}`,
            `Verbatim open-cards: ${bucket.openCard.toLocaleString('en-US')}`,
            `SHA-256: ${bucket.shaPct.toFixed(1)}%`,
            '<span style="color:#a1a1aa">Click bar to cross-filter reader</span>'
          ].join('<br/>')
        }
      },
      grid: { left: 52, right: 20, top: 40, bottom: windowMode === 'all' ? 48 : 32 },
      xAxis: {
        type: 'category',
        data: xLabels,
        axisLabel: {
          interval: windowMode === 'all' ? 'auto' : 0,
          rotate: windowMode === 'all' ? 45 : 0
        }
      },
      yAxis: {
        type: 'value',
        name: 'Sources',
        nameTextStyle: { color: '#a1a1aa', fontSize: 10 },
        axisLabel: { formatter: (v: number) => formatCompactNumber(v) }
      },
      series: [
        {
          name: 'Metadata Digests',
          type: 'bar',
          stack: 'storage',
          data: buckets.map((b) => ({
            value: b.digest,
            itemStyle: {
              color: '#22d3ee',
              opacity: selectedYear && selectedYear !== b.yearParam ? 0.3 : 0.88
            }
          })),
          markLine: { silent: true, symbol: 'none', data: epochMarkLines }
        },
        {
          name: 'Verbatim Open Cards',
          type: 'bar',
          stack: 'storage',
          data: buckets.map((b) => ({
            value: b.openCard,
            itemStyle: {
              color: '#34d399',
              opacity: selectedYear && selectedYear !== b.yearParam ? 0.3 : 0.95
            }
          }))
        }
      ]
    }
  }, [buckets, epochMarkLines, metric, selectedYear, windowMode])

  const csvRows = useMemo<Record<string, CsvPrimitive>[]>(
    () =>
      buckets.map((b) => ({
        period: b.label,
        total_sources: b.total,
        metadata_digests: b.digest,
        verbatim_open_cards: b.openCard,
        sha_verified: b.shaVerified,
        sha_pct: b.shaPct,
        cumulative_citations: b.citations
      })),
    [buckets]
  )

  const selectYear = (yearParam: string): void => {
    const next = selectedYear === yearParam ? '' : yearParam
    setSelectedYear(next)
    writeUrlParam('year', next, '')
    window.dispatchEvent(new CustomEvent('timeline:select-year', { detail: { year: next } }))
  }

  const handleChartClick = (params: ECElementEvent): void => {
    const idx = params.dataIndex
    if (typeof idx !== 'number') return
    const bucket = buckets[idx]
    if (!bucket) return
    selectYear(bucket.yearParam)
  }

  const subtitle =
    metric === 'citations'
      ? `2026 lag: ${data.meta.year2026Citations.toLocaleString('en-US')} cites across ${data.meta.year2026Sources.toLocaleString('en-US')} rows.`
      : metric === 'sha'
        ? `${data.meta.shaVerifiedCount.toLocaleString('en-US')} verified vs ${data.meta.shaNullCount} honest null WAF/403 hashes.`
        : `Click any bar to cross-filter reader below (${data.meta.minPublishedDate.slice(0, 4)}–${data.meta.maxPublishedDate.slice(0, 4)}).`

  return (
    <div className="flex flex-col gap-2">
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-2 border border-base-content/10 bg-base-200/85 px-3 py-1.5 lg:flex-nowrap">
        <div role="tablist" className="tabs tabs-box tabs-xs flex-nowrap bg-base-300/70" aria-label="Timeline window">
          <button
            type="button"
            role="tab"
            aria-selected={windowMode === 'modern'}
            className={`tab font-mono-tabular shrink-0 whitespace-nowrap ${windowMode === 'modern' ? 'tab-active text-primary' : ''}`}
            onClick={() => {
              setWindowMode('modern')
              writeUrlParam('window', 'modern', 'modern')
            }}
          >
            Modern (Pre-2017 + 2017–26)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={windowMode === 'all'}
            className={`tab font-mono-tabular shrink-0 whitespace-nowrap ${windowMode === 'all' ? 'tab-active text-primary' : ''}`}
            onClick={() => {
              setWindowMode('all')
              writeUrlParam('window', 'all', 'modern')
            }}
          >
            All Years (1865–2026)
          </button>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {selectedYear && (
            <button
              type="button"
              className="badge badge-warning badge-outline badge-sm font-mono-tabular shrink-0 cursor-pointer gap-1"
              onClick={() => selectYear(selectedYear)}
              aria-label={`Clear year filter ${selectedYear}`}
            >
              year: {selectedYear} ×
            </button>
          )}
          <select
            aria-label="Select timeline metric"
            className="select select-xs select-bordered font-mono-tabular bg-base-300 pr-8 text-xs"
            value={metric}
            onChange={(e) => {
              const next = e.target.value as 'count' | 'citations' | 'sha'
              setMetric(next)
              writeUrlParam('metric', next, 'count')
            }}
          >
            <option value="count">Metric: Volume</option>
            <option value="citations">Metric: Citations</option>
            <option value="sha">Metric: SHA %</option>
          </select>
        </div>
      </div>

      <HudChart
        option={option}
        heightPx={400}
        title="Primary Source Archive Density & Verification (1865–2026)"
        subtitle={subtitle}
        sourceBadge="sources"
        ariaLabel="Primary source archive publication density, citation volume, and SHA-256 verification rate from 1865 to 2026"
        csvRows={csvRows}
        csvFilename="timeline-density.csv"
        onChartClick={handleChartClick}
      />
    </div>
  )
}
