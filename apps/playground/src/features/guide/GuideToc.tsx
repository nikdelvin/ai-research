import type { GuideChapterEntry } from '@config/lenses'
import { useEffect, useState } from 'react'

interface GuideTocProps {
  readonly chapters: readonly GuideChapterEntry[]
  readonly estimatedReadMinutes: number
}

export const GuideToc = ({ chapters, estimatedReadMinutes }: GuideTocProps) => {
  const [activeId, setActiveId] = useState<string>(chapters[0]?.id ?? '')
  const [progressPct, setProgressPct] = useState<number>(0)

  useEffect(() => {
    const updateProgress = (): void => {
      const doc = document.documentElement
      const scrollable = Math.max(doc.scrollHeight - window.innerHeight, 1)
      const ratio = Math.min(Math.max(window.scrollY / scrollable, 0), 1)
      setProgressPct(Math.round(ratio * 100))
    }

    const chapterElements = chapters
      .map((ch) => document.getElementById(ch.id))
      .filter((el): el is HTMLElement => el !== null)

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        const first = visible[0]
        if (first?.target.id) {
          setActiveId(first.target.id)
        }
      },
      { rootMargin: '-80px 0px -65% 0px', threshold: 0 }
    )

    for (const el of chapterElements) observer.observe(el)
    window.addEventListener('scroll', updateProgress, { passive: true })
    window.addEventListener('resize', updateProgress, { passive: true })
    updateProgress()

    const cleanup = (): void => {
      observer.disconnect()
      window.removeEventListener('scroll', updateProgress)
      window.removeEventListener('resize', updateProgress)
    }

    document.addEventListener('astro:before-swap', cleanup, { once: true })

    return () => {
      document.removeEventListener('astro:before-swap', cleanup)
      cleanup()
    }
  }, [chapters])

  const jumpToChapter = (id: string): void => {
    const target = document.getElementById(id)
    if (!target) return
    setActiveId(id)
    target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    window.history.replaceState({}, '', `${window.location.pathname}${window.location.search}#${id}`)
  }

  return (
    <>
      <details className="collapse collapse-arrow mb-6 border border-base-content/10 bg-base-200/80 xl:hidden">
        <summary className="collapse-title font-mono-tabular flex items-center justify-between py-2.5 pr-9 text-xs text-base-content/80">
          <span>Jump to Chapter (9)</span>
          <span className="text-info">{progressPct}% read</span>
        </summary>
        <div className="collapse-content pt-0 pb-3">
          <div className="mb-2 h-1 w-full bg-base-300">
            <div className="h-full bg-info transition-all duration-150" style={{ width: `${progressPct}%` }} />
          </div>
          <nav aria-label="Guide chapters mobile navigation" className="flex flex-col gap-0.5">
            {chapters.map((ch) => {
              const isActive = activeId === ch.id
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => jumpToChapter(ch.id)}
                  className={`flex items-center justify-between gap-2 rounded-field px-2.5 py-1.5 text-left text-xs transition-colors ${isActive ? 'bg-base-300 font-semibold text-info' : 'text-base-content/75 hover:bg-base-300/60'}`}
                >
                  <span className="truncate">{ch.shortTitle}</span>
                  {ch.isFlagship && (
                    <span className="badge badge-outline badge-warning badge-xs font-mono-tabular shrink-0 uppercase">
                      Key
                    </span>
                  )}
                </button>
              )
            })}
          </nav>
        </div>
      </details>

      <aside className="hidden xl:block" aria-label="Executive Guide table of contents">
        <div className="sticky top-16 flex flex-col gap-3 border border-base-content/10 bg-base-200/75 p-4">
          <div className="border-fade-tl pointer-events-none absolute top-0 left-0 h-3.5 w-3.5" aria-hidden="true" />
          <div
            className="border-fade-br pointer-events-none absolute right-0 bottom-0 h-3.5 w-3.5"
            aria-hidden="true"
          />

          <div className="flex items-center justify-between gap-2">
            <span className="font-mono-tabular text-[10px] tracking-[0.14em] text-base-content/55 uppercase">
              Chapters
            </span>
            <span className="font-mono-tabular text-[10px] text-base-content/50">~{estimatedReadMinutes} min</span>
          </div>

          <div className="flex flex-col gap-1">
            <div
              className="h-1 w-full bg-base-300"
              role="progressbar"
              aria-valuenow={progressPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Reading progress"
            >
              <div className="h-full bg-info transition-all duration-150" style={{ width: `${progressPct}%` }} />
            </div>
            <div className="font-mono-tabular flex justify-between text-[10px] text-base-content/45">
              <span>Progress</span>
              <span>{progressPct}%</span>
            </div>
          </div>

          <nav
            aria-label="Guide chapter outline"
            className="flex flex-col gap-0.5 border-t border-base-content/10 pt-2.5"
          >
            {chapters.map((ch) => {
              const isActive = activeId === ch.id
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => jumpToChapter(ch.id)}
                  className={`flex items-center justify-between gap-1.5 rounded-field border-l-2 px-2.5 py-1.5 text-left text-[12px] leading-snug transition-colors ${
                    isActive
                      ? 'border-info bg-base-300/80 font-medium text-base-content'
                      : 'border-transparent text-base-content/65 hover:bg-base-300/45 hover:text-base-content/90'
                  }`}
                >
                  <span className="truncate">{ch.shortTitle}</span>
                  {ch.isFlagship && (
                    <span className="badge badge-outline badge-warning badge-xs font-mono-tabular shrink-0 text-[9px] uppercase">
                      Core
                    </span>
                  )}
                </button>
              )
            })}
          </nav>

          <p className="font-mono-tabular border-t border-base-content/10 pt-2.5 text-[10px] leading-relaxed text-base-content/45">
            Every figure links directly into live observatory lenses &amp; SHA-verified sources.
          </p>
        </div>
      </aside>
    </>
  )
}
