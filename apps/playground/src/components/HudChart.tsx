import { type CsvPrimitive, rowsToCsv, triggerDataUrlDownload, triggerTextDownload } from '@lib/csv-export'
import { OBSIDIAN_HUD_THEME_NAME, registerObsidianHudTheme } from '@lib/echarts-theme'
import type { ECElementEvent, ECharts, EChartsOption } from 'echarts'
import * as echarts from 'echarts'
import { useEffect, useRef } from 'react'
import { ChartErrorBoundary } from './ChartErrorBoundary'

export interface HudChartProps {
  readonly option: EChartsOption
  readonly heightPx?: number
  readonly title: string
  readonly subtitle?: string
  readonly csvRows?: readonly Record<string, CsvPrimitive>[]
  readonly csvFilename?: string
  readonly ariaLabel: string
  readonly sourceBadge?: string
  readonly className?: string
  readonly onChartClick?: (params: ECElementEvent) => void
}

const slugify = (input: string): string =>
  input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'chart'

const HudChartCanvas = ({
  option,
  heightPx = 380,
  title,
  subtitle,
  csvRows,
  csvFilename,
  ariaLabel,
  sourceBadge,
  className = '',
  onChartClick
}: HudChartProps) => {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const chartRef = useRef<ECharts | null>(null)
  const optionRef = useRef(option)
  optionRef.current = option
  const onClickRef = useRef(onChartClick)
  onClickRef.current = onChartClick

  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    registerObsidianHudTheme(echarts)
    const chart = echarts.init(el, OBSIDIAN_HUD_THEME_NAME, { renderer: 'canvas' })
    chartRef.current = chart
    chart.setOption(optionRef.current, { notMerge: true })

    const fontsApi = typeof document !== 'undefined' ? document.fonts : undefined
    if (fontsApi?.ready) {
      void fontsApi.ready.then(() => {
        if (!chart.isDisposed()) {
          chart.getZr().refresh()
          chart.resize()
        }
      })
    }

    const handleClick = (params: ECElementEvent): void => {
      onClickRef.current?.(params)
    }
    chart.on('click', handleClick)

    let rafId = 0
    const observer = new ResizeObserver(() => {
      if (rafId !== 0) cancelAnimationFrame(rafId)
      rafId = requestAnimationFrame(() => {
        if (!chart.isDisposed()) chart.resize()
      })
    })
    observer.observe(el)

    const disposeChart = (): void => {
      if (rafId !== 0) {
        cancelAnimationFrame(rafId)
        rafId = 0
      }
      observer.disconnect()
      if (!chart.isDisposed()) {
        chart.off('click', handleClick)
        chart.dispose()
      }
      if (chartRef.current === chart) chartRef.current = null
    }

    document.addEventListener('astro:before-swap', disposeChart, { once: true })

    return () => {
      document.removeEventListener('astro:before-swap', disposeChart)
      disposeChart()
    }
  }, [])

  useEffect(() => {
    const chart = chartRef.current
    if (!chart || chart.isDisposed()) return
    chart.setOption(option, { notMerge: true })
  }, [option])

  const handleExportPng = (): void => {
    const chart = chartRef.current
    if (!chart || chart.isDisposed()) return
    const url = chart.getDataURL({ type: 'png', pixelRatio: 2, backgroundColor: '#0a0a0a' })
    triggerDataUrlDownload(`${slugify(title)}.png`, url)
  }

  const handleExportCsv = (): void => {
    if (!csvRows || csvRows.length === 0) return
    const csv = rowsToCsv(csvRows)
    const name = csvFilename ?? `${slugify(title)}.csv`
    triggerTextDownload(name, csv, 'text/csv;charset=utf-8')
  }

  return (
    <section
      className={`relative flex h-full flex-col border border-base-content/10 bg-base-200/85 p-4 ${className}`}
      aria-label={ariaLabel}
    >
      <div className="border-fade-tl pointer-events-none absolute top-0 left-0 h-4 w-4" aria-hidden="true" />
      <div className="border-fade-tr pointer-events-none absolute top-0 right-0 h-4 w-4" aria-hidden="true" />
      <div className="border-fade-bl pointer-events-none absolute bottom-0 left-0 h-4 w-4" aria-hidden="true" />
      <div className="border-fade-br pointer-events-none absolute right-0 bottom-0 h-4 w-4" aria-hidden="true" />

      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-center gap-2">
            <h3
              className="font-display min-w-0 truncate text-sm font-semibold tracking-wide text-base-content"
              title={title}
            >
              {title}
            </h3>
            {sourceBadge && (
              <span className="badge badge-outline badge-xs font-mono-tabular shrink-0 border-base-content/20 text-base-content/65">
                {sourceBadge}
              </span>
            )}
          </div>
          {subtitle && (
            <p className="font-mono-tabular mt-0.5 truncate text-[11px] text-base-content/60" title={subtitle}>
              {subtitle}
            </p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            className="btn btn-ghost btn-xs font-mono-tabular border border-base-content/15 text-[10px] uppercase"
            onClick={handleExportPng}
            aria-label={`Export ${title} as PNG`}
          >
            PNG
          </button>
          {csvRows && csvRows.length > 0 && (
            <button
              type="button"
              className="btn btn-ghost btn-xs font-mono-tabular border border-base-content/15 text-[10px] uppercase"
              onClick={handleExportCsv}
              aria-label={`Export ${title} data as CSV`}
            >
              CSV
            </button>
          )}
        </div>
      </div>

      <div
        ref={containerRef}
        className="mt-auto w-full"
        style={{ height: `${heightPx}px`, minHeight: `${heightPx}px` }}
        role="img"
        aria-label={ariaLabel}
      />
    </section>
  )
}

export const HudChart = (props: HudChartProps) => {
  const heightPx = props.heightPx ?? 380
  return (
    <ChartErrorBoundary title={props.title} minHeightPx={heightPx + 72}>
      <HudChartCanvas {...props} heightPx={heightPx} />
    </ChartErrorBoundary>
  )
}
