import type { SoftwareHistoryPayload } from '@data/builders/software-history'
import { withBase } from '@lib/base-path'
import { useMemo, useState } from 'react'
import {
  computeSupplyEraDeltas,
  DEFAULT_SUPPLY_METRIC,
  LAYER_LABELS,
  SUPPLY_LAYER_ORDER,
  sourceArchiveHref,
  unpackSupplySeries,
  unpackSupplySeriesList
} from './software-history-engine'
import { dispatchSoftwareSupplySelect, writeUrlParam } from './url-state'

interface SupplyCensusDeckProps {
  readonly data: SoftwareHistoryPayload
  readonly selectedLayer: string
  readonly selectedRegistry: string
  readonly selectedMetric: string
  readonly onSelectSupply: (patch: { layer?: string; registry?: string; metric?: string }) => void
}

export const SupplyCensusDeck = ({
  data,
  selectedLayer,
  selectedRegistry,
  selectedMetric,
  onSelectSupply
}: SupplyCensusDeckProps) => {
  const [onlyNegControls, setOnlyNegControls] = useState(false)
  const supplyRows = useMemo(() => unpackSupplySeries(data.supplySeries, data.dicts), [data])
  const seriesList = useMemo(() => unpackSupplySeriesList(data.supplySeries, data.dicts), [data])
  const eraDeltas = useMemo(() => computeSupplyEraDeltas(supplyRows), [supplyRows])

  const activeLayer = selectedLayer || 'all'
  const filteredSeries = useMemo(
    () =>
      seriesList.filter((s) => {
        if (activeLayer !== 'all' && s.supply_layer !== activeLayer) return false
        if (selectedRegistry !== 'all' && s.registry_source !== selectedRegistry) return false
        if (onlyNegControls && !s.is_negative_control) return false
        return true
      }),
    [seriesList, activeLayer, selectedRegistry, onlyNegControls]
  )

  const registries = useMemo(() => {
    const base = activeLayer === 'all' ? seriesList : seriesList.filter((s) => s.supply_layer === activeLayer)
    return Array.from(new Set(base.map((s) => s.registry_source))).sort()
  }, [seriesList, activeLayer])

  const activeSeries =
    filteredSeries.find((s) => s.metric_name === selectedMetric) ??
    seriesList.find((s) => s.metric_name === selectedMetric) ??
    filteredSeries.find((s) => s.pointCount > 1) ??
    filteredSeries[0] ??
    seriesList[0]

  const visibleDeltas = useMemo(
    () =>
      eraDeltas
        .filter((d) => {
          if (activeLayer !== 'all' && d.supplyLayer !== activeLayer) return false
          if (selectedRegistry !== 'all' && d.registrySource !== selectedRegistry) return false
          if (onlyNegControls && !d.isNegativeControl) return false
          return true
        })
        .sort((a, b) => (b.ratio ?? 0) - (a.ratio ?? 0)),
    [eraDeltas, activeLayer, selectedRegistry, onlyNegControls]
  )

  const pickMetric = (metricName: string, layer: string, registry: string): void => {
    onSelectSupply({ metric: metricName, layer, registry })
    writeUrlParam('metric', metricName, DEFAULT_SUPPLY_METRIC)
    writeUrlParam('layer', layer, 'all')
    writeUrlParam('registry', registry, 'all')
    dispatchSoftwareSupplySelect({ metric: metricName, layer, registry })
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3 md:grid-cols-4">
        {SUPPLY_LAYER_ORDER.map((layer) => {
          const rows = supplyRows.filter((r) => r.supply_layer === layer).length
          const metrics = seriesList.filter((s) => s.supply_layer === layer).length
          const active = activeLayer === layer
          return (
            <button
              key={layer}
              type="button"
              onClick={() => {
                const next = active ? 'all' : layer
                onSelectSupply({ layer: next, registry: 'all' })
                writeUrlParam('layer', next, 'all')
                writeUrlParam('registry', 'all', 'all')
              }}
              className={`border p-3 text-left transition-colors ${
                active
                  ? 'border-primary bg-primary/10'
                  : 'border-base-content/10 bg-base-200/60 hover:border-base-content/25'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-tabular text-[10px] uppercase text-base-content/60">
                  {layer === 'startup_launch_and_distribution_funnel' ? 'Ring 2D' : 'Ring 2C'}
                </span>
                <span className="font-mono-tabular text-[10px] text-primary">{metrics} metrics</span>
              </div>
              <div className="font-display mt-1 text-xs font-semibold text-base-content">
                {LAYER_LABELS[layer] ?? layer}
              </div>
              <div className="font-mono-tabular mt-1 text-sm font-semibold text-base-content">
                {rows.toLocaleString('en-US')} rows
              </div>
            </button>
          )
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border border-base-content/10 bg-base-200/40 p-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter supply registry"
            className="select select-xs select-bordered font-mono-tabular bg-base-300"
            value={selectedRegistry}
            onChange={(e) => {
              onSelectSupply({ registry: e.target.value })
              writeUrlParam('registry', e.target.value, 'all')
            }}
          >
            <option value="all">All Registries ({registries.length})</option>
            {registries.map((reg) => (
              <option key={reg} value={reg}>
                {reg}
              </option>
            ))}
          </select>
          <label className="flex cursor-pointer items-center gap-1.5 font-mono-tabular text-[11px]">
            <input
              type="checkbox"
              className="checkbox checkbox-xs checkbox-warning"
              checked={onlyNegControls}
              onChange={(e) => setOnlyNegControls(e.target.checked)}
            />
            <span>Negative controls only (rubygems / linux / debian)</span>
          </label>
        </div>

        <a
          href={withBase('/lens/13-saas-apocalypse')}
          data-astro-prefetch
          className="btn btn-outline btn-xs font-mono-tabular border-warning/40 text-warning"
        >
          Cross-Ref: 200 P11.03 Funnel Rows → Lens 13 SaaS
        </a>
      </div>

      {activeSeries && (
        <div className="border border-base-content/10 bg-base-200/70 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display text-sm font-semibold text-base-content">{activeSeries.metric_name}</h3>
              <span className="badge badge-outline badge-xs font-mono-tabular border-primary/40 text-primary">
                {activeSeries.registry_source}
              </span>
              <span className="badge badge-outline badge-xs font-mono-tabular border-base-content/20">
                {activeSeries.series_kind}
              </span>
              {activeSeries.is_negative_control && (
                <span className="badge badge-warning badge-xs font-mono-tabular">Negative Control</span>
              )}
            </div>
            <a
              href={sourceArchiveHref(activeSeries.default_source_id)}
              data-astro-prefetch
              className="link link-primary font-mono-tabular text-[10px]"
            >
              {activeSeries.default_source_id} ↗
            </a>
          </div>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            <div className="border border-base-content/10 bg-base-300/40 p-3">
              <div className="font-mono-tabular text-[10px] uppercase text-base-content/50">
                Verbatim Sampling Frame Notes
              </div>
              <p className="mt-1 text-xs text-base-content/85">{activeSeries.sampling_frame_notes}</p>
            </div>
            <div className="border border-warning/25 bg-warning/5 p-3">
              <div className="font-mono-tabular text-[10px] uppercase text-warning">
                Left-Truncation & Opacity Caveat
              </div>
              <p className="mt-1 text-xs text-base-content/85">{activeSeries.left_truncation_caveat}</p>
            </div>
          </div>
        </div>
      )}

      <div className="border border-base-content/10 bg-base-200/60 p-4">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="font-display text-sm font-semibold text-base-content">
            Isolated 2021/2022 → 2025/2026 Era Deltas ({visibleDeltas.length} series)
          </h3>
          <span className="font-mono-tabular text-[10px] text-base-content/55">
            Click any metric to load in hero timeline
          </span>
        </div>
        <div className="max-h-72 overflow-auto">
          <table className="table table-xs font-mono-tabular">
            <thead>
              <tr className="text-[10px] uppercase text-base-content/55">
                <th>Registry</th>
                <th>Metric</th>
                <th>Layer</th>
                <th>Base</th>
                <th>Latest</th>
                <th className="text-right">Ratio</th>
                <th className="text-right">% Chg</th>
                <th>Role</th>
              </tr>
            </thead>
            <tbody>
              {visibleDeltas.slice(0, 40).map((d) => (
                <tr
                  key={`${d.supplyLayer}|${d.registrySource}|${d.metricName}`}
                  className="cursor-pointer border-base-content/10 hover:bg-base-300/40"
                  onClick={() => pickMetric(d.metricName, d.supplyLayer, d.registrySource)}
                >
                  <td className="text-primary">{d.registrySource}</td>
                  <td className="max-w-[220px] truncate text-base-content/90">{d.metricName}</td>
                  <td className="text-[10px] text-base-content/60">{d.seriesKind}</td>
                  <td>
                    {d.baselinePeriod}: {d.baselineValue.toLocaleString('en-US')}
                  </td>
                  <td>
                    {d.latestPeriod}: {d.latestValue.toLocaleString('en-US')}
                  </td>
                  <td className="text-right">{d.ratio !== null ? `${d.ratio.toFixed(2)}×` : '—'}</td>
                  <td
                    className={`text-right ${
                      d.pctChange === null ? '' : d.pctChange < 0 ? 'text-error' : 'text-success'
                    }`}
                  >
                    {d.pctChange !== null ? `${d.pctChange > 0 ? '+' : ''}${d.pctChange.toFixed(1)}%` : '—'}
                  </td>
                  <td>
                    {d.isNegativeControl ? (
                      <span className="badge badge-warning badge-xs">Control</span>
                    ) : (
                      <span className="text-[10px] text-base-content/50">Series</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
