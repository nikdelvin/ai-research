import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { PLAYGROUND_ROOT } from '../data/builders/shared.ts'
import { findForbiddenPatternHits } from '../lib/build-hygiene.ts'
import { DEFAULT_LOCALE, type LocaleDefinition, SUPPORTED_LOCALES } from './locales.ts'
import { extractTemplateVars, extractTokenRefs } from './runtime.ts'

const LOCALES_DIR = join(PLAYGROUND_ROOT, 'src', 'i18n', 'locales')
const EMAIL_REGEX = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i
const RAW_HTML_TAG_RE = /<\/?[a-z][a-z0-9]*(?:\s[^>]*)?>/i

const ALLOWED_QUERY_VALUES: Readonly<Record<string, Readonly<Record<string, readonly string[]>>>> = {
  '/lens/01-progress': { view: ['eci', 'evals'] },
  '/lens/03-economics': { tab: ['pareto', 'deflation', 'pricing', 'proliferation'] },
  '/lens/04-timeline': { tab: ['milestones', 'sources', 'policy', 'providers'] },
  '/lens/05-corpora': { tab: ['fields', 'usage', 'litigation', 'core', 'scolary'] },
  '/lens/06-macro': { section: ['infra', 'capital', 'geopolitics'] },
  '/lens/07-trajectories': { section: ['blockers', 'security', 'audits', 'forecasts'] },
  '/lens/08-robotics': { section: ['scaling', 'vla', 'tco', 'dualfront'] },
  '/lens/09-people': { section: ['network', 'dossiers', 'shifts', 'agency'] },
  '/lens/10-cognition': { section: ['moravec', 'bandwidth', 'genomic', 'prosthetics'] },
  '/lens/11-evolutionary': { section: ['simulator', 'circuits', 'equilibria', 'accountability'] },
  '/lens/12-software-history': { section: ['supply', 'survival', 'monetization', 'ownership'] },
  '/lens/13-saas-apocalypse': { section: ['panel', 'pivots', 'saturation', 'archetypes'] },
  '/lens/14-synthesis': { section: ['loops', 'bayesian', 'findings', 'rings'] },
  '/lens/15-methodology': { section: ['compute', 'corpus', 'qa', 'governance'] }
}

const STRUCTURAL_KEYS = new Set([
  'id',
  'num',
  'kind',
  'chartId',
  'tableId',
  'hydration',
  'href',
  'proofHref',
  'accent',
  'tone',
  'isFlagship'
])
const OPTIONAL_KEYS = new Set(['keywords', 'heading', 'titleAccent', 'controlBadge', 'proofLabel', 'title'])

const validateLensQueryHref = (href: string, path: string, errors: string[]): void => {
  if (!href.startsWith('/lens/')) return
  const url = new URL(href, 'https://example.test')
  const allowedForRoute = ALLOWED_QUERY_VALUES[url.pathname]
  if (!allowedForRoute) return
  for (const [paramKey, allowedVals] of Object.entries(allowedForRoute)) {
    const val = url.searchParams.get(paramKey)
    if (val !== null && !allowedVals.includes(val)) {
      errors.push(`${path}: invalid query param ${paramKey}="${val}" in "${href}"`)
    }
  }
}

const validateLeafHygiene = (text: string, path: string, errors: string[], knownVars?: ReadonlySet<string>): void => {
  if (text.trim().length === 0) {
    errors.push(`${path}: empty string value`)
    return
  }
  const hits = findForbiddenPatternHits(text)
  if (hits.length > 0) {
    errors.push(`${path}: forbidden pattern(s) ${hits.join(', ')}`)
  }
  if (EMAIL_REGEX.test(text)) {
    errors.push(`${path}: zero-PII email address detected`)
  }
  if (RAW_HTML_TAG_RE.test(text)) {
    errors.push(`${path}: raw HTML tag forbidden in locale JSON (use inline tokens)`)
  }
  if (knownVars) {
    for (const varName of extractTemplateVars(text)) {
      if (!knownVars.has(varName)) {
        errors.push(`${path}: unknown template variable "{{${varName}}}"`)
      }
    }
  }
  const refs = extractTokenRefs(text)
  for (const href of [...refs.lensHrefs, ...refs.links]) {
    validateLensQueryHref(href, path, errors)
  }
}

const compareValues = (
  base: unknown,
  target: unknown,
  path: string,
  errors: string[],
  knownVars?: ReadonlySet<string>
): { keysChecked: number; varsChecked: number; citationsChecked: number } => {
  let keysChecked = 0
  let varsChecked = 0
  let citationsChecked = 0

  if (typeof base === 'string') {
    if (typeof target !== 'string') {
      errors.push(`${path}: expected string, got ${typeof target}`)
      return { keysChecked: 1, varsChecked, citationsChecked }
    }
    keysChecked += 1
    validateLeafHygiene(target, path, errors, knownVars)

    const baseVars = extractTemplateVars(base)
    const targetVars = extractTemplateVars(target)
    varsChecked += baseVars.length
    if (baseVars.join(',') !== targetVars.join(',')) {
      errors.push(`${path}: placeholder mismatch — expected [${baseVars.join(', ')}], got [${targetVars.join(', ')}]`)
    }

    const baseRefs = extractTokenRefs(base)
    const targetRefs = extractTokenRefs(target)
    citationsChecked += baseRefs.sources.length + baseRefs.lensHrefs.length + baseRefs.links.length
    if (baseRefs.sources.join(',') !== targetRefs.sources.join(',')) {
      errors.push(
        `${path}: [src:] mismatch — expected [${baseRefs.sources.join(', ')}], got [${targetRefs.sources.join(', ')}]`
      )
    }
    if (baseRefs.lensHrefs.join(',') !== targetRefs.lensHrefs.join(',')) {
      errors.push(
        `${path}: [lens:] href mismatch — expected [${baseRefs.lensHrefs.join(', ')}], got [${targetRefs.lensHrefs.join(', ')}]`
      )
    }
    if (baseRefs.links.join(',') !== targetRefs.links.join(',')) {
      errors.push(
        `${path}: [link:] href mismatch — expected [${baseRefs.links.join(', ')}], got [${targetRefs.links.join(', ')}]`
      )
    }

    const lastKey =
      path
        .split('.')
        .pop()
        ?.replace(/\[\d+\]$/, '') ?? ''
    if (STRUCTURAL_KEYS.has(lastKey) && base !== target) {
      errors.push(`${path}: structural field "${lastKey}" must match base ("${base}" vs "${target}")`)
    }
    return { keysChecked, varsChecked, citationsChecked }
  }

  if (typeof base === 'boolean' || typeof base === 'number') {
    if (typeof target !== typeof base) {
      errors.push(`${path}: expected ${typeof base}, got ${typeof target}`)
    } else if (base !== target) {
      errors.push(`${path}: boolean/number mismatch (${String(base)} vs ${String(target)})`)
    }
    return { keysChecked: 1, varsChecked, citationsChecked }
  }

  if (Array.isArray(base)) {
    if (!Array.isArray(target)) {
      errors.push(`${path}: expected array, got ${typeof target}`)
      return { keysChecked, varsChecked, citationsChecked }
    }
    if (base.length !== target.length) {
      errors.push(`${path}: array length mismatch (expected ${base.length}, got ${target.length})`)
    }
    const len = Math.min(base.length, target.length)
    for (let i = 0; i < len; i += 1) {
      const res = compareValues(base[i], target[i], `${path}[${i}]`, errors, knownVars)
      keysChecked += res.keysChecked
      varsChecked += res.varsChecked
      citationsChecked += res.citationsChecked
    }
    return { keysChecked, varsChecked, citationsChecked }
  }

  if (base && typeof base === 'object') {
    if (!target || typeof target !== 'object' || Array.isArray(target)) {
      errors.push(`${path}: expected object`)
      return { keysChecked, varsChecked, citationsChecked }
    }
    const baseObj = base as Readonly<Record<string, unknown>>
    const targetObj = target as Readonly<Record<string, unknown>>
    const baseKeys = Object.keys(baseObj).sort()
    const targetKeys = Object.keys(targetObj).sort()

    for (const k of baseKeys) {
      if (!(k in targetObj)) {
        errors.push(`${path}.${k}: missing key`)
        continue
      }
      const res = compareValues(baseObj[k], targetObj[k], `${path}.${k}`, errors, knownVars)
      keysChecked += res.keysChecked
      varsChecked += res.varsChecked
      citationsChecked += res.citationsChecked
    }
    for (const k of targetKeys) {
      if (!(k in baseObj) && !OPTIONAL_KEYS.has(k)) {
        errors.push(`${path}.${k}: unexpected extra key`)
      }
    }
    return { keysChecked, varsChecked, citationsChecked }
  }

  return { keysChecked, varsChecked, citationsChecked }
}

const scanBaseHygiene = (val: unknown, path: string, errors: string[], knownVars?: ReadonlySet<string>): void => {
  if (typeof val === 'string') {
    validateLeafHygiene(val, path, errors, knownVars)
    return
  }
  if (Array.isArray(val)) {
    for (let idx = 0; idx < val.length; idx += 1) {
      scanBaseHygiene(val[idx], `${path}[${idx}]`, errors, knownVars)
    }
    return
  }
  if (val && typeof val === 'object') {
    for (const [k, v] of Object.entries(val as Readonly<Record<string, unknown>>)) {
      if ((k === 'href' || k === 'proofHref') && typeof v === 'string') {
        validateLensQueryHref(v, `${path}.${k}`, errors)
      }
      scanBaseHygiene(v, `${path}.${k}`, errors, knownVars)
    }
  }
}

export interface ValidateLocalePairResult {
  readonly errors: readonly string[]
  readonly keysChecked: number
  readonly varsChecked: number
  readonly citationsChecked: number
}

export const validateLocalePair = (
  base: unknown,
  target: unknown,
  label: string,
  knownVars?: ReadonlySet<string>
): ValidateLocalePairResult => {
  const errors: string[] = []
  scanBaseHygiene(base, `en:${label}`, errors, knownVars)
  const counts = compareValues(base, target, label, errors, knownVars)
  return { errors, ...counts }
}

export interface ValidateAllLocalesResult {
  readonly errors: readonly string[]
  readonly filesChecked: number
  readonly keysChecked: number
  readonly varsChecked: number
  readonly citationsChecked: number
  readonly localesChecked: readonly string[]
}

const requiredNamespacesForLocale = (loc: LocaleDefinition): string[] => {
  const namespaces = new Set<string>(['chrome.json'])
  for (const route of loc.readyRoutes) {
    if (route === '*' || route === '/guide') {
      namespaces.add('guide.json')
    }
  }
  return [...namespaces]
}

export const validateAllLocales = (
  guideVarsKeys?: ReadonlySet<string>,
  options: { readonly localesDir?: string; readonly locales?: readonly LocaleDefinition[] } = {}
): ValidateAllLocalesResult => {
  const localesDir = options.localesDir ?? LOCALES_DIR
  const locales = options.locales ?? SUPPORTED_LOCALES
  const errors: string[] = []
  let filesChecked = 0
  let keysChecked = 0
  let varsChecked = 0
  let citationsChecked = 0

  const baseDir = join(localesDir, DEFAULT_LOCALE)
  const baseNamespaces = ['chrome.json', 'guide.json']
  const baseData: Record<string, unknown> = {}

  for (const ns of baseNamespaces) {
    const basePath = join(baseDir, ns)
    if (!existsSync(basePath)) {
      errors.push(`Missing base locale file: ${DEFAULT_LOCALE}/${ns}`)
      continue
    }
    const parsed = JSON.parse(readFileSync(basePath, 'utf-8')) as unknown
    baseData[ns] = parsed
    filesChecked += 1
    scanBaseHygiene(parsed, `${DEFAULT_LOCALE}/${ns}`, errors, ns === 'guide.json' ? guideVarsKeys : undefined)
  }

  for (const loc of locales) {
    if (loc.code === DEFAULT_LOCALE) continue
    for (const ns of requiredNamespacesForLocale(loc)) {
      const targetPath = join(localesDir, loc.code, ns)
      if (!existsSync(targetPath)) {
        errors.push(`Missing locale file: ${loc.code}/${ns}`)
        continue
      }
      const target = JSON.parse(readFileSync(targetPath, 'utf-8')) as unknown
      const base = baseData[ns]
      if (!base) continue
      filesChecked += 1
      const res = compareValues(
        base,
        target,
        `${loc.code}/${ns}`,
        errors,
        ns === 'guide.json' ? guideVarsKeys : undefined
      )
      keysChecked += res.keysChecked
      varsChecked += res.varsChecked
      citationsChecked += res.citationsChecked
    }
  }

  return {
    errors,
    filesChecked,
    keysChecked,
    varsChecked,
    citationsChecked,
    localesChecked: locales.map((l) => l.code)
  }
}
