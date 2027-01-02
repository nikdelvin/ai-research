import type { SearchIndexPayload, SearchItemKind } from '@data/builders/overview'
import { withBase } from '@lib/base-path'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

interface CommandPaletteProps {
  readonly index: SearchIndexPayload
}

type FilterKind = 'all' | SearchItemKind

const KIND_BADGE_MAP: Readonly<Record<SearchItemKind, string>> = {
  guide: 'border-base-content/55 text-base-content',
  lens: 'border-base-content/40 text-base-content/90',
  finding: 'border-base-content/30 text-base-content/80',
  source: 'border-base-content/20 text-base-content/65'
}

const navigateToHref = async (href: string): Promise<void> => {
  const target = withBase(href)
  try {
    const { navigate } = await import('astro:transitions/client')
    await navigate(target)
  } catch {
    window.location.assign(target)
  }
}

export const CommandPalette = ({ index }: CommandPaletteProps) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [query, setQuery] = useState('')
  const [filterKind, setFilterKind] = useState<FilterKind>('all')
  const [activeIdx, setActiveIdx] = useState(0)

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    const pool = filterKind === 'all' ? index.items : index.items.filter((item) => item.kind === filterKind)
    if (needle.length === 0) return pool.slice(0, 40)
    return pool
      .filter(
        (item) =>
          item.title.toLowerCase().includes(needle) ||
          item.meta.toLowerCase().includes(needle) ||
          item.id.toLowerCase().includes(needle)
      )
      .slice(0, 40)
  }, [filterKind, index.items, query])

  const openModal = useCallback((): void => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (!dialog.open) dialog.showModal()
    requestAnimationFrame(() => inputRef.current?.focus())
  }, [])

  const closeModal = useCallback((): void => {
    const dialog = dialogRef.current
    if (dialog?.open) dialog.close()
  }, [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      const target = event.target as HTMLElement | null
      const inEditable =
        target !== null &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        if (dialogRef.current?.open) {
          closeModal()
        } else {
          openModal()
        }
        return
      }

      if (event.key === '/' && !inEditable && !dialogRef.current?.open) {
        event.preventDefault()
        openModal()
      }
    }

    const onClickDelegate = (event: MouseEvent): void => {
      const target = event.target as HTMLElement | null
      if (target?.closest('[data-open-cmdk]')) {
        event.preventDefault()
        openModal()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('click', onClickDelegate)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('click', onClickDelegate)
    }
  }, [closeModal, openModal])

  const handleSelect = (href: string): void => {
    closeModal()
    setQuery('')
    setActiveIdx(0)
    void navigateToHref(href)
  }

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIdx((prev) => (filtered.length === 0 ? 0 : Math.min(prev + 1, filtered.length - 1)))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIdx((prev) => Math.max(prev - 1, 0))
    } else if (event.key === 'Enter') {
      const selected = filtered[activeIdx]
      if (selected) {
        event.preventDefault()
        handleSelect(selected.href)
      }
    }
  }

  const tabs: readonly { readonly id: FilterKind; readonly label: string }[] = [
    { id: 'all', label: `All (${index.items.length})` },
    { id: 'guide', label: `Guide (${index.totalGuideEntries})` },
    { id: 'lens', label: `Lenses (${index.totalLenses})` },
    { id: 'finding', label: `Findings (${index.totalFindings})` },
    { id: 'source', label: `Sources (${index.indexedSources}/${index.totalSources.toLocaleString('en-US')})` }
  ]

  return (
    <dialog id="hud-cmdk-modal" ref={dialogRef} className="modal" aria-label="Quick-jump command palette">
      <div className="modal-box relative max-w-2xl border border-base-content/15 bg-base-200 p-0">
        <div className="border-fade-tl pointer-events-none absolute top-0 left-0 h-4 w-4" aria-hidden="true" />
        <div className="border-fade-tr pointer-events-none absolute top-0 right-0 h-4 w-4" aria-hidden="true" />

        <div className="flex items-center gap-2 border-b border-base-content/10 px-4 py-3">
          <span className="font-mono-tabular text-xs text-primary">&gt;_</span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setActiveIdx(0)
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="Jump to lens, finding, or top-cited source…"
            className="input input-ghost input-sm font-mono-tabular w-full text-xs focus:outline-none"
            aria-label="Search observatory index"
          />
          <button type="button" className="btn btn-ghost btn-xs font-mono-tabular" onClick={closeModal}>
            ESC
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1 border-b border-base-content/10 px-3 py-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setFilterKind(tab.id)
                setActiveIdx(0)
              }}
              className={`btn btn-xs font-mono-tabular ${filterKind === tab.id ? 'btn-primary' : 'btn-ghost text-base-content/65'}`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <ul className="max-h-96 overflow-x-hidden overflow-y-auto p-2" aria-label="Search results">
          {filtered.length === 0 && (
            <li className="font-mono-tabular px-3 py-6 text-center text-xs text-base-content/50">
              No matching records in compact index ({index.indexedSources} of{' '}
              {index.totalSources.toLocaleString('en-US')} sources indexed).
            </li>
          )}
          {filtered.map((item, idx) => {
            const shortHref = item.href.split('?')[0] ?? item.href
            return (
              <li key={`${item.kind}-${item.id}`}>
                <button
                  type="button"
                  onClick={() => handleSelect(item.href)}
                  onMouseEnter={() => setActiveIdx(idx)}
                  className={`flex w-full items-start justify-between gap-3 px-3 py-2 text-left transition-colors ${idx === activeIdx ? 'bg-base-300 text-base-content' : 'text-base-content/75 hover:bg-base-300/60'}`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`badge badge-outline badge-xs font-mono-tabular shrink-0 uppercase ${KIND_BADGE_MAP[item.kind]}`}
                      >
                        {item.kind}
                      </span>
                      <span className="truncate text-xs font-medium">{item.title}</span>
                    </div>
                    <p className="font-mono-tabular mt-0.5 truncate text-[10px] text-base-content/50">{item.meta}</p>
                  </div>
                  <span
                    className="font-mono-tabular hidden max-w-[10rem] shrink-0 truncate text-[10px] text-base-content/40 sm:inline"
                    title={item.href}
                  >
                    {shortHref}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>

        <div className="font-mono-tabular flex items-center justify-between border-t border-base-content/10 px-4 py-2 text-[10px] text-base-content/45">
          <span>↑↓ select · Enter open · Esc close</span>
          <span>
            Top {index.indexedSources} / {index.totalSources.toLocaleString('en-US')} sources
          </span>
        </div>
      </div>

      <form method="dialog" className="modal-backdrop">
        <button type="submit">close</button>
      </form>
    </dialog>
  )
}
