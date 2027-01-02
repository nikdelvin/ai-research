import type { GuideMessages, GuideTocEntryMessage } from '@i18n/types'
import { useEffect, useRef, useState } from 'react'

interface GuideTocProps {
  readonly chapters: readonly GuideTocEntryMessage[]
  readonly estimatedReadMinutes: number
  readonly messages: GuideMessages['toc']
  readonly variant?: 'mobile' | 'desktop' | 'both'
}

export const GuideToc = ({ chapters, estimatedReadMinutes, messages, variant = 'both' }: GuideTocProps) => {
  const [activeId, setActiveId] = useState<string>(chapters[0]?.id ?? '')
  const [progressPct, setProgressPct] = useState<number>(0)
  const mobileDetailsRef = useRef<HTMLDetailsElement | null>(null)

  useEffect(() => {
    const chapterElements = chapters
      .map((ch) => document.getElementById(ch.id))
      .filter((el): el is HTMLElement => el !== null)

    const updateReadingState = (): void => {
      const doc = document.documentElement
      const scrollable = Math.max(doc.scrollHeight - window.innerHeight, 1)
      const ratio = Math.min(Math.max(window.scrollY / scrollable, 0), 1)
      setProgressPct(Math.round(ratio * 100))

      const hairline = document.getElementById('hud-reading-progress')
      if (hairline) {
        hairline.style.width = `${(ratio * 100).toFixed(2)}%`
      }

      if (chapterElements.length > 0) {
        let current = chapterElements[0]?.id ?? ''
        for (const el of chapterElements) {
          if (el.getBoundingClientRect().top <= 120) {
            current = el.id
          } else {
            break
          }
        }
        if (current) setActiveId(current)
      }
    }

    window.addEventListener('scroll', updateReadingState, { passive: true })
    window.addEventListener('resize', updateReadingState, { passive: true })
    updateReadingState()

    const cleanup = (): void => {
      window.removeEventListener('scroll', updateReadingState)
      window.removeEventListener('resize', updateReadingState)
      const hairline = document.getElementById('hud-reading-progress')
      if (hairline) hairline.style.width = '0%'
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
    if (mobileDetailsRef.current) {
      mobileDetailsRef.current.open = false
    }
    target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    window.history.replaceState({}, '', `${window.location.pathname}${window.location.search}#${id}`)
  }

  const showMobile = variant === 'mobile' || variant === 'both'
  const showDesktop = variant === 'desktop' || variant === 'both'

  return (
    <>
      {showMobile && (
        <details
          ref={mobileDetailsRef}
          className="collapse collapse-arrow border border-base-content/10 bg-base-200/85 xl:hidden"
        >
          <summary className="collapse-title font-mono-tabular flex items-center justify-between py-2.5 pr-9 text-xs text-base-content/80">
            <span>
              {messages.mobileJump} ({chapters.length})
            </span>
            <span className="text-info">
              {progressPct}% {messages.mobileReadPct}
            </span>
          </summary>
          <div className="collapse-content pt-0 pb-3">
            <div className="mb-2 h-1 w-full bg-base-300">
              <div className="h-full bg-info transition-all duration-150" style={{ width: `${progressPct}%` }} />
            </div>
            <nav aria-label={messages.mobileAria} className="flex flex-col gap-0.5">
              {chapters.map((ch) => {
                const isActive = activeId === ch.id
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => jumpToChapter(ch.id)}
                    className={`flex items-center justify-between gap-2 px-2.5 py-1.5 text-left text-xs transition-colors ${isActive ? 'bg-base-300 font-semibold text-base-content' : 'text-base-content/75 hover:bg-base-300/60'}`}
                  >
                    <span className="truncate">{ch.shortTitle}</span>
                    {ch.isFlagship && (
                      <span className="badge badge-outline badge-warning badge-xs font-mono-tabular shrink-0 uppercase">
                        {messages.flagshipShort}
                      </span>
                    )}
                  </button>
                )
              })}
            </nav>
          </div>
        </details>
      )}

      {showDesktop && (
        <aside className="hidden h-full xl:block" aria-label={messages.desktopAria}>
          <div className="sticky top-[4.75rem] flex max-h-[calc(100vh-5.75rem)] flex-col gap-3 overflow-y-auto border border-base-content/10 bg-base-200/75 p-4">
            <div className="border-fade-tl pointer-events-none absolute top-0 left-0 h-3.5 w-3.5" aria-hidden="true" />
            <div
              className="border-fade-br pointer-events-none absolute right-0 bottom-0 h-3.5 w-3.5"
              aria-hidden="true"
            />

            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-tabular text-[10px] tracking-[0.14em] text-base-content/55 uppercase">
                {messages.chaptersHeading}
              </span>
              <span className="font-mono-tabular text-[10px] text-base-content/50">
                ~{estimatedReadMinutes} {messages.minutesUnit}
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <div
                className="h-1 w-full bg-base-300"
                role="progressbar"
                aria-valuenow={progressPct}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={messages.progressAria}
              >
                <div className="h-full bg-info transition-all duration-150" style={{ width: `${progressPct}%` }} />
              </div>
              <div className="font-mono-tabular flex justify-between text-[10px] text-base-content/45">
                <span>{messages.progressLabel}</span>
                <span>{progressPct}%</span>
              </div>
            </div>

            <nav
              aria-label={messages.outlineAria}
              className="flex flex-col gap-0.5 border-t border-base-content/10 pt-2.5"
            >
              {chapters.map((ch) => {
                const isActive = activeId === ch.id
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => jumpToChapter(ch.id)}
                    className={`flex items-center justify-between gap-1.5 border-l-2 px-2.5 py-1.5 text-left text-[12px] leading-snug transition-colors ${
                      isActive
                        ? 'border-info bg-base-300/80 font-medium text-base-content'
                        : 'border-transparent text-base-content/65 hover:bg-base-300/45 hover:text-base-content/90'
                    }`}
                  >
                    <span className="truncate">{ch.shortTitle}</span>
                    {ch.isFlagship && (
                      <span className="badge badge-outline badge-warning badge-xs font-mono-tabular shrink-0 text-[9px] uppercase">
                        {messages.flagshipDesktop}
                      </span>
                    )}
                  </button>
                )
              })}
            </nav>

            <p className="font-mono-tabular border-t border-base-content/10 pt-2.5 text-[10px] leading-relaxed text-base-content/45">
              {messages.footerHint}
            </p>
          </div>
        </aside>
      )}
    </>
  )
}
