export const SUITE_SLUGS = [
  'arc-agi-1',
  'arc-agi-2',
  'terminal-bench-4.1',
  'terminal-bench-4.0',
  'swe-bench-verified',
  'weirdml-v1',
  'weirdml-v3',
  're-bench',
  'arc-agi-3',
  'rsi-bench'
] as const
export type SuiteSlug = (typeof SUITE_SLUGS)[number]

export const PARETO_AXES = ['cost', 'tokens', 'flops'] as const
export type ParetoAxis = (typeof PARETO_AXES)[number]

export const OPENNESS_FILTERS = ['all', 'L0', 'L1', 'L2', 'L4'] as const
export type OpennessFilterParam = (typeof OPENNESS_FILTERS)[number]

export const SCAFFOLD_FILTERS = ['all', 'standard', 'adapter'] as const
export type ScaffoldFilterParam = (typeof SCAFFOLD_FILTERS)[number]

export const DEFLATION_SCOPES = ['all', 'major'] as const
export type DeflationScope = (typeof DEFLATION_SCOPES)[number]

export const API_VIEWS = ['eci', 'dispersion', 'mlperf'] as const
export type ApiViewMode = (typeof API_VIEWS)[number]

export const LAG_VIEWS = ['stages', 'gap', 'licenses'] as const
export type LagViewMode = (typeof LAG_VIEWS)[number]

export const EVIDENCE_TABS = ['pareto', 'deflation', 'pricing', 'proliferation'] as const
export type EconomicsEvidenceTab = (typeof EVIDENCE_TABS)[number]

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
