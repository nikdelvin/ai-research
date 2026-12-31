export type HeroView = 'eci' | 'evals'
export type OpennessFilter = 'all' | 'closed' | 'open'
export type CiToggle = '1' | '0'
export type MetrVersionParam = 'v1.1' | 'v1.0'
export type MetrWindowParam = 'full' | 'post2022'
export type GrowthMode = 'scatter' | 'flops' | 'ttc'
export type BioMode = 'pretrain' | 'inference'
export type JPerTokMode = '0.1' | '0.5' | '2.0'
export type EvidenceTab = 'saturation' | 'holdouts' | 'ols' | 'epochs'

export const HERO_VIEWS = ['eci', 'evals'] as const
export const OPENNESS_FILTERS = ['all', 'closed', 'open'] as const
export const CI_TOGGLES = ['1', '0'] as const
export const METR_VERSIONS = ['v1.1', 'v1.0'] as const
export const METR_WINDOWS = ['full', 'post2022'] as const
export const GROWTH_MODES = ['scatter', 'flops', 'ttc'] as const
export const BIO_MODES = ['pretrain', 'inference'] as const
export const J_PER_TOK_MODES = ['0.1', '0.5', '2.0'] as const
export const EVIDENCE_TABS = ['saturation', 'holdouts', 'ols', 'epochs'] as const
export const BENCHMARK_SLUGS = [
  'gpqa-diamond',
  'mmlu-pro',
  'aime-2025',
  'frontiermath',
  'arc-agi-1',
  'arc-agi-2',
  'swe-bench-verified',
  'osworld-verified'
] as const

export type BenchmarkSlug = (typeof BENCHMARK_SLUGS)[number]

export const readUrlParam = <T extends string>(
  params: URLSearchParams,
  key: string,
  allowed: readonly T[],
  fallback: T
): T => {
  const raw = params.get(key)
  if (raw !== null && (allowed as readonly string[]).includes(raw)) {
    return raw as T
  }
  return fallback
}

export const writeUrlParam = (key: string, value: string, defaultValue: string): void => {
  if (typeof window === 'undefined') return
  const url = new URL(window.location.href)
  if (value === defaultValue) {
    url.searchParams.delete(key)
  } else {
    url.searchParams.set(key, value)
  }
  window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`)
}

export const isoToMs = (iso: string): number => Date.parse(`${iso}T00:00:00Z`)

export const msToDecYear = (ms: number): number => {
  const d = new Date(ms)
  const y = d.getUTCFullYear()
  const start = Date.UTC(y, 0, 1)
  const end = Date.UTC(y + 1, 0, 1)
  return y + (ms - start) / (end - start)
}

export const decYearToMs = (decYear: number): number => {
  const y = Math.floor(decYear)
  const start = Date.UTC(y, 0, 1)
  const end = Date.UTC(y + 1, 0, 1)
  return Math.round(start + (decYear - y) * (end - start))
}

export const formatPValue = (p: number | null): string => {
  if (p === null || !Number.isFinite(p)) return '—'
  if (p < 0.0001) return p.toExponential(2)
  if (p < 0.01) return p.toFixed(4)
  return p.toFixed(3)
}
