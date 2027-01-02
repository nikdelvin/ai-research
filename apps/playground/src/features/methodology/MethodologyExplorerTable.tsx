import type { MethodologyPayload } from '@data/builders/methodology'
import { triggerTextDownload } from '@lib/csv-export'
import { useEffect, useMemo, useState } from 'react'
import {
  activeSecondsForCap,
  buildAuditsCsv,
  buildDecisionsCsv,
  buildPhasesCsv,
  buildSessionsCsv,
  type UnpackedSession
} from './methodology-engine'
import {
  METHODOLOGY_TABLE_TABS,
  type MethodologyTableTab,
  readFreeTextParam,
  type TurnGapCap,
  writeUrlParam
} from './url-state'

interface MethodologyExplorerTableProps {
  readonly data: MethodologyPayload
  readonly sessions: readonly UnpackedSession[]
  readonly cap: TurnGapCap
  readonly tab: MethodologyTableTab
  readonly onTabChange: (tab: MethodologyTableTab) => void
}

const PAGE_SIZE = 30

const TAB_LABELS: Readonly<Record<MethodologyTableTab, string>> = {
  sessions: 'Sessions',
  audits: 'Quality Audits',
  decisions: 'SPEC Decisions',
  phases: 'Phase Rollups'
}

export const MethodologyExplorerTable = ({ data, sessions, cap, tab, onTabChange }: MethodologyExplorerTableProps) => {
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(0)
  const [sortDesc, setSortDesc] = useState(true)

  useEffect(() => {
    const sync = (): void => {
      const p = new URLSearchParams(window.location.search)
      setQuery(readFreeTextParam(p, 'q', ''))
      setPage(0)
    }
    sync()
    document.addEventListener('astro:page-load', sync)
    return () => {
      document.removeEventListener('astro:page-load', sync)
    }
  }, [])

  const q = query.trim().toLowerCase()

  const filteredSessions = useMemo(() => {
    const list = sessions.filter((s) => {
      if (!q) return true
      return (
        s.sessionId.toLowerCase().includes(q) ||
        (s.stepOrRound ?? '').toLowerCase().includes(q) ||
        s.trackType.toLowerCase().includes(q) ||
        s.outcome.toLowerCase().includes(q) ||
        String(s.phase ?? '').includes(q)
      )
    })
    return [...list].sort((a, b) =>
      sortDesc ? b.startedAt.localeCompare(a.startedAt) : a.startedAt.localeCompare(b.startedAt)
    )
  }, [sessions, q, sortDesc])

  const filteredAudits = useMemo(() => {
    const list = data.qualityAudits.filter((a) => {
      if (!q) return true
      return (
        a.id.toLowerCase().includes(q) ||
        a.kind.toLowerCase().includes(q) ||
        a.notes.toLowerCase().includes(q) ||
        String(a.phase).includes(q)
      )
    })
    return [...list].sort((a, b) =>
      sortDesc ? b.phase - a.phase || b.roundOrWave - a.roundOrWave : a.phase - b.phase || a.roundOrWave - b.roundOrWave
    )
  }, [data.qualityAudits, q, sortDesc])

  const filteredDecisions = useMemo(() => {
    const list = data.decisions.filter((d) => {
      if (!q) return true
      return (
        d.id.toLowerCase().includes(q) ||
        d.title.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q) ||
        d.initiator.toLowerCase().includes(q) ||
        d.specVersion.toLowerCase().includes(q)
      )
    })
    return [...list].sort((a, b) =>
      sortDesc ? b.recordedAt.localeCompare(a.recordedAt) : a.recordedAt.localeCompare(b.recordedAt)
    )
  }, [data.decisions, q, sortDesc])

  const filteredPhases = useMemo(() => {
    const list = data.phaseMetrics.filter((m) => {
      if (!q) return true
      return (
        m.snapshotId.toLowerCase().includes(q) ||
        m.freezeTag.toLowerCase().includes(q) ||
        String(m.phaseNumber).includes(q)
      )
    })
    return [...list].sort((a, b) =>
      sortDesc
        ? b.freezeTag.localeCompare(a.freezeTag) || a.phaseNumber - b.phaseNumber
        : a.freezeTag.localeCompare(b.freezeTag) || a.phaseNumber - b.phaseNumber
    )
  }, [data.phaseMetrics, q, sortDesc])

  const totalCount =
    tab === 'sessions'
      ? filteredSessions.length
      : tab === 'audits'
        ? filteredAudits.length
        : tab === 'decisions'
          ? filteredDecisions.length
          : filteredPhases.length
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE))
  const safePage = Math.min(page, totalPages - 1)
  const start = safePage * PAGE_SIZE
  const end = start + PAGE_SIZE

  const handleExport = (): void => {
    if (tab === 'sessions')
      triggerTextDownload('lens15-sessions.csv', buildSessionsCsv(filteredSessions), 'text/csv;charset=utf-8')
    else if (tab === 'audits')
      triggerTextDownload('lens15-quality-audits.csv', buildAuditsCsv(filteredAudits), 'text/csv;charset=utf-8')
    else if (tab === 'decisions')
      triggerTextDownload('lens15-spec-decisions.csv', buildDecisionsCsv(filteredDecisions), 'text/csv;charset=utf-8')
    else triggerTextDownload('lens15-phase-metrics.csv', buildPhasesCsv(filteredPhases), 'text/csv;charset=utf-8')
  }

  return (
    <div className="border border-base-content/10 bg-base-200/85 p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1">
          {METHODOLOGY_TABLE_TABS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                onTabChange(t)
                setPage(0)
                writeUrlParam('tab', t, 'sessions')
              }}
              className={`btn btn-xs font-mono-tabular ${tab === t ? 'btn-primary' : 'btn-ghost text-base-content/65'}`}
            >
              {TAB_LABELS[t]}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setPage(0)
              writeUrlParam('q', e.target.value, '')
            }}
            placeholder={`Filter ${TAB_LABELS[tab].toLowerCase()}…`}
            className="input input-xs input-bordered w-48 bg-base-100 font-mono-tabular text-xs"
            aria-label={`Filter ${TAB_LABELS[tab]}`}
          />
          <button
            type="button"
            onClick={() => setSortDesc((v) => !v)}
            className="btn btn-outline btn-xs font-mono-tabular border-base-content/15"
          >
            Sort: {sortDesc ? 'Desc' : 'Asc'}
          </button>
          <button
            type="button"
            onClick={handleExport}
            className="btn btn-outline btn-xs font-mono-tabular border-primary/40 text-primary"
          >
            CSV ({totalCount})
          </button>
        </div>
      </div>

      <div className="min-h-[300px] overflow-x-auto">
        {tab === 'sessions' && (
          <table className="table table-xs font-mono-tabular text-xs">
            <thead>
              <tr className="text-[10px] text-base-content/50 uppercase">
                <th>Session</th>
                <th>Phase / Step</th>
                <th>Track</th>
                <th className="text-right">Active ({cap}s)</th>
                <th className="text-right">Tokens (In/Out)</th>
                <th className="text-right">Cost ($)</th>
                <th className="text-right">Quota %</th>
                <th>Outcome</th>
              </tr>
            </thead>
            <tbody>
              {filteredSessions.slice(start, end).map((s) => (
                <tr key={s.sessionId} className="border-base-content/10">
                  <td className="text-primary">{s.sessionId}</td>
                  <td>
                    {s.phase !== null ? `P${s.phase}` : '—'} · {s.stepOrRound ?? '—'}
                  </td>
                  <td className="text-base-content/75">{s.trackType}</td>
                  <td className="text-right">{(activeSecondsForCap(s, cap) / 60).toFixed(1)}m</td>
                  <td className="text-right">
                    {s.inputTokens !== null ? `${(s.inputTokens / 1e3).toFixed(0)}k` : '—'} /{' '}
                    {s.outputTokens !== null ? `${(s.outputTokens / 1e3).toFixed(0)}k` : '—'}
                  </td>
                  <td className="text-right">{s.costMidUsd !== null ? `$${s.costMidUsd.toFixed(2)}` : '—'}</td>
                  <td className="text-right">
                    {s.quotaPct !== null ? `${s.quotaPct.toFixed(2)}%` : '—'}
                    <span className="ml-1 text-[10px] text-base-content/45">
                      {s.quotaBasis === 'observed_gate_delta' ? 'obs' : 'est'}
                    </span>
                  </td>
                  <td className={s.outcome === 'completed' ? 'text-accent' : 'text-warning'}>{s.outcome}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'audits' && (
          <table className="table table-xs font-mono-tabular text-xs">
            <thead>
              <tr className="text-[10px] text-base-content/50 uppercase">
                <th>Audit ID</th>
                <th>Phase</th>
                <th>Kind</th>
                <th className="text-right">Checks / Cells</th>
                <th className="text-right">High / M-L</th>
                <th className="text-right">Fixed / Found</th>
                <th className="text-right">Gaps</th>
                <th>Note</th>
              </tr>
            </thead>
            <tbody>
              {filteredAudits.slice(start, end).map((a) => (
                <tr key={a.id} className="border-base-content/10">
                  <td className="text-primary">{a.id}</td>
                  <td>P{a.phase}</td>
                  <td className="text-base-content/75">{a.kind}</td>
                  <td className="text-right">{a.checksOrCells.toLocaleString('en-US')}</td>
                  <td className="text-right">
                    {a.criticalHigh} / {a.mediumLow}
                  </td>
                  <td className="text-right text-accent">
                    {a.fixed} / {a.found}
                  </td>
                  <td className="text-right">{a.gaps}</td>
                  <td className="max-w-[280px] truncate text-base-content/70" title={a.notes}>
                    {a.notes}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'decisions' && (
          <table className="table table-xs font-mono-tabular text-xs">
            <thead>
              <tr className="text-[10px] text-base-content/50 uppercase">
                <th>Date</th>
                <th>Spec</th>
                <th>Category</th>
                <th>Initiator</th>
                <th>Title</th>
                <th>SHA</th>
              </tr>
            </thead>
            <tbody>
              {filteredDecisions.slice(start, end).map((d) => (
                <tr key={d.id} className="border-base-content/10">
                  <td>{d.recordedAt}</td>
                  <td className="text-secondary">{d.specVersion}</td>
                  <td className="text-base-content/75">{d.category}</td>
                  <td className="text-base-content/70">{d.initiator}</td>
                  <td className="max-w-[340px] truncate" title={`${d.title} — ${d.impact}`}>
                    {d.title}
                  </td>
                  <td className="text-primary">{d.gitAnchor ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'phases' && (
          <table className="table table-xs font-mono-tabular text-xs">
            <thead>
              <tr className="text-[10px] text-base-content/50 uppercase">
                <th>Freeze</th>
                <th>Phase</th>
                <th className="text-right">Steps</th>
                <th className="text-right">A / B</th>
                <th className="text-right">Net (h)</th>
                <th className="text-right">Wall (h)</th>
                <th className="text-right">Cost ($)</th>
                <th className="text-right">Quota %</th>
                <th className="text-right">Cells</th>
              </tr>
            </thead>
            <tbody>
              {filteredPhases.slice(start, end).map((m) => (
                <tr key={m.snapshotId} className="border-base-content/10">
                  <td className="text-base-content/65">{m.freezeTag}</td>
                  <td className="text-primary">P{m.phaseNumber}</td>
                  <td className="text-right">
                    {m.stepsCompleted}/{m.stepsPlanned}
                  </td>
                  <td className="text-right">
                    {m.tickACount}/{m.tickBCount}
                  </td>
                  <td className="text-right">{m.netActiveHours.toFixed(2)}</td>
                  <td className="text-right">{m.stdWallHours.toFixed(2)}</td>
                  <td className="text-right">${m.costMidUsd.toFixed(0)}</td>
                  <td className="text-right">{m.quotaTotalPct.toFixed(1)}%</td>
                  <td className="text-right">{m.cellsAudited.toLocaleString('en-US')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="mt-3 flex items-center justify-between font-mono-tabular text-xs text-base-content/60">
        <span>
          Showing {totalCount === 0 ? 0 : start + 1}–{Math.min(end, totalCount)} of {totalCount}
        </span>
        <div className="flex gap-1">
          <button
            type="button"
            disabled={safePage === 0}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            className="btn btn-outline btn-xs border-base-content/15"
          >
            Prev
          </button>
          <span className="px-2 py-1">
            {safePage + 1}/{totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages - 1}
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            className="btn btn-outline btn-xs border-base-content/15"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  )
}
