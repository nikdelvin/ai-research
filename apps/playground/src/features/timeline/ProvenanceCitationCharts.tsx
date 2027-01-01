import { HudChart } from '@components/HudChart'
import type { TimelinePayload } from '@data/builders/timeline'
import type { CsvPrimitive } from '@lib/csv-export'
import type { EChartsOption } from 'echarts'
import { useEffect, useMemo, useState } from 'react'
import { formatCompactNumber, humanizeToken } from './timeline-engine'
import {
  MIX_VIEWS,
  PROV_VIEWS,
  readUrlParam,
  type TimelineMixView,
  type TimelineProvView,
  writeUrlParam
} from './url-state'

interface ProvenanceCitationChartsProps {
  readonly data: TimelinePayload
}

export const ProvenanceCitationCharts = ({ data }: ProvenanceCitationChartsProps) => {
  const [mixView, setMixView] = useState<TimelineMixView>('kinds')
  const [provView, setProvView] = useState<TimelineProvView>('storage')

  useEffect(() => {
    const syncFromUrl = (): void => {
      const params = new URLSearchParams(window.location.search)
      setMixView(readUrlParam(params, 'mixView', MIX_VIEWS, 'kinds'))
      setProvView(readUrlParam(params, 'provView', PROV_VIEWS, 'storage'))
    }
    syncFromUrl()
    document.addEventListener('astro:page-load', syncFromUrl)
    return () => document.removeEventListener('astro:page-load', syncFromUrl)
  }, [])

  const leftOption = useMemo<EChartsOption>(() => {
    if (mixView === 'rings') {
      const rows = [...data.ringCounts].reverse()
      return {
        animationDuration: 240,
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
        grid: { left: 48, right: 24, top: 20, bottom: 28 },
        xAxis: { type: 'value', axisLabel: { formatter: (v: number) => formatCompactNumber(v) } },
        yAxis: { type: 'category', data: rows.map((r) => `Ring ${r.ring}`) },
        series: [
          {
            name: 'Linked sources',
            type: 'bar',
            data: rows.map((r) => r.count),
            itemStyle: { color: '#a78bfa' }
          }
        ]
      }
    }

    if (mixView === 'domains') {
      const rows = [...data.topDomains].reverse()
      return {
        animationDuration: 240,
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
        grid: { left: 132, right: 24, top: 20, bottom: 28 },
        xAxis: { type: 'value', axisLabel: { formatter: (v: number) => formatCompactNumber(v) } },
        yAxis: { type: 'category', data: rows.map((r) => r.label) },
        series: [
          {
            name: 'Sources',
            type: 'bar',
            data: rows.map((r) => r.count),
            itemStyle: { color: '#38bdf8' }
          }
        ]
      }
    }

    const rows = [...data.kindCounts].reverse()
    return {
      animationDuration: 240,
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (raw: unknown) => {
          const arr = Array.isArray(raw) ? raw : [raw]
          const first = arr[0] as { dataIndex?: number } | undefined
          const row = first?.dataIndex !== undefined ? rows[first.dataIndex] : undefined
          if (!row) return ''
          return [
            `<strong>${humanizeToken(row.kind)}</strong>`,
            `Total: ${row.count.toLocaleString('en-US')}`,
            `Open cards: ${row.openCardCount.toLocaleString('en-US')}`,
            `Citation-indexed: ${row.citedCount.toLocaleString('en-US')}`,
            `Null SHA-256: ${row.shaNullCount.toLocaleString('en-US')}`
          ].join('<br/>')
        }
      },
      grid: { left: 112, right: 24, top: 20, bottom: 28 },
      xAxis: { type: 'value', axisLabel: { formatter: (v: number) => formatCompactNumber(v) } },
      yAxis: { type: 'category', data: rows.map((r) => humanizeToken(r.kind)) },
      series: [
        {
          name: 'Sources',
          type: 'bar',
          data: rows.map((r) => r.count),
          itemStyle: { color: '#22d3ee' }
        }
      ]
    }
  }, [data.kindCounts, data.ringCounts, data.topDomains, mixView])

  const leftCsv = useMemo<Record<string, CsvPrimitive>[]>(() => {
    if (mixView === 'rings') return data.ringCounts.map((r) => ({ ring: r.ring, linked_sources: r.count }))
    if (mixView === 'domains') return data.topDomains.map((d) => ({ domain: d.label, sources: d.count }))
    return data.kindCounts.map((k) => ({
      source_kind: k.kind,
      total: k.count,
      open_cards: k.openCardCount,
      cited: k.citedCount,
      sha_null: k.shaNullCount
    }))
  }, [data.kindCounts, data.ringCounts, data.topDomains, mixView])

  const rightOption = useMemo<EChartsOption>(() => {
    if (provView === 'licenses') {
      const rows = [...data.licenseCounts].reverse()
      return {
        animationDuration: 240,
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
        grid: { left: 132, right: 24, top: 20, bottom: 28 },
        xAxis: { type: 'value', axisLabel: { formatter: (v: number) => formatCompactNumber(v) } },
        yAxis: {
          type: 'category',
          data: rows.map((r) => (r.license.length > 20 ? `${r.license.slice(0, 19)}…` : r.license))
        },
        series: [
          {
            name: 'Digests',
            type: 'bar',
            stack: 'lic',
            data: rows.map((r) => r.digestCount),
            itemStyle: { color: '#22d3ee' }
          },
          {
            name: 'Open Cards',
            type: 'bar',
            stack: 'lic',
            data: rows.map((r) => r.openCardCount),
            itemStyle: { color: '#34d399' }
          }
        ]
      }
    }

    if (provView === 'cited') {
      const rows = [...data.topCited].reverse()
      return {
        animationDuration: 240,
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'shadow' },
          formatter: (raw: unknown) => {
            const arr = Array.isArray(raw) ? raw : [raw]
            const first = arr[0] as { dataIndex?: number } | undefined
            const row = first?.dataIndex !== undefined ? rows[first.dataIndex] : undefined
            if (!row) return ''
            return [
              `<strong>${row.title}</strong>`,
              `ID: ${row.sourceId}`,
              `Year: ${row.year} · ${humanizeToken(row.kind)}`,
              `Citations: ${row.citations.toLocaleString('en-US')}`,
              row.velocityPerYr !== null ? `Velocity: ${row.velocityPerYr.toLocaleString('en-US')}/yr` : ''
            ]
              .filter(Boolean)
              .join('<br/>')
          }
        },
        grid: { left: 158, right: 24, top: 20, bottom: 28 },
        xAxis: { type: 'value', axisLabel: { formatter: (v: number) => formatCompactNumber(v) } },
        yAxis: {
          type: 'category',
          data: rows.map((r) => (r.title.length > 24 ? `${r.title.slice(0, 23)}…` : r.title))
        },
        series: [
          {
            name: 'Citations',
            type: 'bar',
            data: rows.map((r) => r.citations),
            itemStyle: { color: '#fbbf24' }
          }
        ]
      }
    }

    const digestVerified = data.meta.shaVerifiedCount - data.meta.openCardCount
    const digestNull = data.meta.shaNullCount
    return {
      animationDuration: 240,
      legend: { top: 4, right: 10 },
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      grid: { left: 56, right: 20, top: 40, bottom: 32 },
      xAxis: { type: 'category', data: ['Metadata Digests', 'Verbatim Open Cards'] },
      yAxis: { type: 'value', axisLabel: { formatter: (v: number) => formatCompactNumber(v) } },
      series: [
        {
          name: 'SHA-256 Verified',
          type: 'bar',
          stack: 'prov',
          data: [digestVerified, data.meta.openCardCount],
          itemStyle: { color: '#34d399' }
        },
        {
          name: 'Honest Null (WAF/403)',
          type: 'bar',
          stack: 'prov',
          data: [digestNull, 0],
          itemStyle: { color: '#fb7185' }
        }
      ]
    }
  }, [data.licenseCounts, data.meta, data.topCited, provView])

  const rightCsv = useMemo<Record<string, CsvPrimitive>[]>(() => {
    if (provView === 'licenses') {
      return data.licenseCounts.map((l) => ({
        license_spdx: l.license,
        total: l.count,
        open_cards: l.openCardCount,
        digests: l.digestCount
      }))
    }
    if (provView === 'cited') {
      return data.topCited.map((c) => ({
        source_id: c.sourceId,
        title: c.title,
        year: c.year,
        kind: c.kind,
        citations: c.citations,
        velocity_per_yr: c.velocityPerYr
      }))
    }
    return [
      {
        storage_mode: 'structured_digest_only',
        sha_verified: data.meta.shaVerifiedCount - data.meta.openCardCount,
        sha_null: data.meta.shaNullCount,
        total: data.meta.digestCount
      },
      {
        storage_mode: 'full_markdown_snapshot',
        sha_verified: data.meta.openCardCount,
        sha_null: 0,
        total: data.meta.openCardCount
      }
    ]
  }, [data.licenseCounts, data.meta, data.topCited, provView])

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
      <div className="flex min-h-[450px] flex-col gap-2">
        <div className="join">
          {(
            [
              ['kinds', '12 Kinds'],
              ['rings', '12 Rings'],
              ['domains', 'Top 15 Domains']
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`join-item btn btn-xs font-mono-tabular ${mixView === key ? 'btn-primary' : 'btn-ghost border border-base-content/15'}`}
              onClick={() => {
                setMixView(key)
                writeUrlParam('mixView', key, 'kinds')
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <HudChart
          option={leftOption}
          heightPx={360}
          title={
            mixView === 'rings'
              ? 'Multi-Ring Source Membership'
              : mixView === 'domains'
                ? 'Top 15 Normalized Host Domains'
                : 'Source Distribution by Kind'
          }
          subtitle={
            mixView === 'rings'
              ? 'Sources can back multiple rings across 48 tables.'
              : mixView === 'domains'
                ? `${data.meta.uniqueDomains} unique domains (${data.meta.rawHostnames} raw hostnames).`
                : '12 canonical source_kind classes across all rings.'
          }
          sourceBadge="48 tables"
          ariaLabel="Source distribution across kinds, research rings, and normalized domains"
          csvRows={leftCsv}
          csvFilename={`timeline-mix-${mixView}.csv`}
        />
      </div>

      <div className="flex min-h-[450px] flex-col gap-2">
        <div className="join">
          {(
            [
              ['storage', 'Storage & SHA'],
              ['licenses', 'SPDX Licenses'],
              ['cited', 'Top 15 Cited']
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`join-item btn btn-xs font-mono-tabular ${provView === key ? 'btn-accent' : 'btn-ghost border border-base-content/15'}`}
              onClick={() => {
                setProvView(key)
                writeUrlParam('provView', key, 'storage')
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <HudChart
          option={rightOption}
          heightPx={360}
          title={
            provView === 'licenses'
              ? 'Top 12 SPDX Licenses (+ Other)'
              : provView === 'cited'
                ? 'Top 15 Most-Cited Primary Sources'
                : 'Storage Mode & SHA-256 Verification'
          }
          subtitle={
            provView === 'licenses'
              ? 'Permissive OSI licenses allow verbatim open-card snapshots.'
              : provView === 'cited'
                ? `${data.meta.citationIndexedCount.toLocaleString('en-US')} indexed totaling ${formatCompactNumber(data.meta.totalCitations)} citations.`
                : `${data.meta.waybackCount} Wayback fallbacks across ${data.meta.digestCount.toLocaleString('en-US')} digests.`
          }
          sourceBadge={provView === 'cited' ? 'openalex' : 'provenance'}
          ariaLabel="Source storage modes, SPDX license breakdown, and top cited works"
          csvRows={rightCsv}
          csvFilename={`timeline-provenance-${provView}.csv`}
        />
      </div>
    </div>
  )
}
