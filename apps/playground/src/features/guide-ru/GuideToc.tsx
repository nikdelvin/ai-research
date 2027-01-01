import { useEffect, useState } from 'react'

export interface TocChapterItem {
  readonly id: string
  readonly number: string
  readonly shortTitle: string
  readonly flagship?: boolean
}

interface GuideTocProps {
  readonly chapters: readonly TocChapterItem[]
  readonly variant?: 'mobile' | 'desktop'
  readonly locale?: 'en' | 'ru'
}

export const GuideToc = ({ chapters, variant = 'desktop', locale = 'en' }: GuideTocProps) => {
  const isRu = locale === 'ru'
  const [activeId, setActiveId] = useState<string>(chapters[0]?.id ?? 'ch-1')
  const [progressPct, setProgressPct] = useState<number>(0)

  useEffect(() => {
    const sections = chapters.map((c) => document.getElementById(c.id)).filter((el): el is HTMLElement => el !== null)

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id)
        }
      },
      { rootMargin: '-80px 0px -65% 0px', threshold: [0, 0.25] }
    )

    for (const sec of sections) observer.observe(sec)

    const onScroll = (): void => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight
      if (scrollable <= 0) {
        setProgressPct(0)
        return
      }
      setProgressPct(Math.max(0, Math.min(100, Math.round((window.scrollY / scrollable) * 100))))
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', onScroll)
    }
  }, [chapters])

  if (variant === 'mobile') {
    return (
      <nav
        className="sticky top-12 z-20 -mx-4 mb-4 flex gap-1.5 overflow-x-auto border-b border-base-content/10 bg-base-100/95 px-4 py-2 backdrop-blur-md xl:hidden"
        aria-label={isRu ? 'Переход по главам гида' : 'Guide chapter jump links'}
      >
        {chapters.map((ch) => {
          const isActive = ch.id === activeId
          return (
            <a
              key={ch.id}
              href={`#${ch.id}`}
              data-astro-prefetch="false"
              className={`btn btn-xs font-mono-tabular shrink-0 gap-1 no-underline ${
                isActive
                  ? ch.flagship
                    ? 'btn-warning'
                    : 'btn-primary'
                  : 'btn-ghost border border-base-content/15 text-base-content/70'
              }`}
            >
              <span>{ch.number}</span>
              <span>{ch.shortTitle}</span>
            </a>
          )
        })}
      </nav>
    )
  }

  return (
    <aside
      className="hidden xl:sticky xl:top-20 xl:block xl:self-start"
      aria-label={isRu ? 'Оглавление гида' : 'Guide table of contents'}
    >
      <div className="border-l border-base-content/10 pl-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-medium text-base-content/55">{isRu ? 'Главы' : 'Chapters'}</span>
          <span className="font-mono-tabular text-[11px] text-primary">
            {progressPct}% {isRu ? 'прочитано' : 'read'}
          </span>
        </div>
        <div className="mb-3 h-1 w-full overflow-hidden rounded-full bg-base-content/10" aria-hidden="true">
          <div className="h-full bg-primary transition-[width] duration-150" style={{ width: `${progressPct}%` }} />
        </div>
        <ol className="m-0 flex list-none flex-col gap-1 p-0">
          {chapters.map((ch) => {
            const isActive = ch.id === activeId
            return (
              <li key={ch.id}>
                <a
                  href={`#${ch.id}`}
                  data-astro-prefetch="false"
                  className={`flex items-center justify-between gap-2 rounded-field px-2 py-1.5 text-xs no-underline transition-colors ${
                    isActive
                      ? ch.flagship
                        ? 'border-l-2 border-warning bg-warning/10 font-semibold text-warning'
                        : 'border-l-2 border-primary bg-primary/10 font-semibold text-primary'
                      : 'text-base-content/65 hover:bg-base-300/70 hover:text-base-content'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="font-mono-tabular text-[10px] opacity-70">{ch.number}</span>
                    <span className="truncate">{ch.shortTitle}</span>
                  </span>
                  {ch.flagship && (
                    <span className="font-mono-tabular text-[10px] text-warning/80">{isRu ? 'Главное' : 'Key'}</span>
                  )}
                </a>
              </li>
            )
          })}
        </ol>
      </div>
    </aside>
  )
}
