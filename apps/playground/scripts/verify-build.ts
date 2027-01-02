import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { LENSES } from '../src/config/lenses.ts'
import {
  GENERATED_DATA_DIR,
  MAX_ROUTE_SLICE_BYTES,
  PLAYGROUND_ROOT,
  type SliceBudgetManifest
} from '../src/data/builders/shared.ts'
import { DEFAULT_LOCALE, SUPPORTED_LOCALES } from '../src/i18n/locales.ts'
import { normalizeBasePath } from '../src/lib/base-path.ts'
import { FORBIDDEN_PATTERNS } from '../src/lib/build-hygiene.ts'

const DIST_DIR = join(PLAYGROUND_ROOT, 'dist')

const FORBIDDEN_RAW_BLOBS: readonly string[] = [
  'v_demographics_fiscal_stress.json',
  'v_sovereign_macro_headroom.json',
  'v_white_collar_and_apprenticeship_cliff.json',
  'v_model_coverage_inventory.json'
]

const collectFiles = (dir: string, out: string[] = []): string[] => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) {
      collectFiles(full, out)
    } else if (entry.isFile()) {
      out.push(full)
    }
  }
  return out
}

const main = (): void => {
  const errors: string[] = []

  if (!existsSync(DIST_DIR)) {
    throw new Error(`Built directory missing: ${DIST_DIR}. Run "astro build" first.`)
  }

  const localizedRoutePaths = SUPPORTED_LOCALES.filter((loc) => loc.code !== DEFAULT_LOCALE).flatMap((loc) =>
    (loc.readyRoutes as readonly string[])
      .filter((route) => route !== '*')
      .map((route) => {
        const clean = route.replace(/^\/+|\/+$/g, '')
        return clean.length === 0
          ? join(DIST_DIR, loc.code, 'index.html')
          : join(DIST_DIR, loc.code, clean, 'index.html')
      })
  )

  const requiredHtml = [
    join(DIST_DIR, 'index.html'),
    join(DIST_DIR, 'guide', 'index.html'),
    ...LENSES.map((lens) => join(DIST_DIR, 'lens', lens.slug, 'index.html')),
    ...localizedRoutePaths
  ]
  for (const htmlPath of requiredHtml) {
    if (!existsSync(htmlPath)) {
      errors.push(`Missing built route HTML: ${htmlPath.replace(PLAYGROUND_ROOT, 'apps/playground')}`)
    }
  }

  const liveLenses = LENSES.filter((lens) => lens.status === 'live')
  if (liveLenses.length !== LENSES.length) {
    errors.push(`Expected all ${LENSES.length} lenses live for Phase 12 gate, got ${liveLenses.length}`)
  }
  for (const lens of liveLenses) {
    const htmlPath = join(DIST_DIR, 'lens', lens.slug, 'index.html')
    if (!existsSync(htmlPath)) continue
    const html = readFileSync(htmlPath, 'utf-8')
    if (html.includes('Scheduled Feature Slice')) {
      errors.push(`Live lens "${lens.slug}" still renders placeholder marker "Scheduled Feature Slice"`)
    }
  }

  if (!existsSync(GENERATED_DATA_DIR)) {
    errors.push('Missing generated data directory: apps/playground/src/data/generated')
  } else {
    const sliceFiles = readdirSync(GENERATED_DATA_DIR).filter((f) => f.endsWith('.json') && f !== 'slice-budget.json')
    for (const file of sliceFiles) {
      const size = statSync(join(GENERATED_DATA_DIR, file)).size
      if (size > MAX_ROUTE_SLICE_BYTES) {
        errors.push(`Generated slice "${file}" exceeds ${MAX_ROUTE_SLICE_BYTES} B (${size} B)`)
      }
    }
    if (!existsSync(join(GENERATED_DATA_DIR, 'guide.json'))) {
      errors.push('Missing generated Executive Guide slice: apps/playground/src/data/generated/guide.json')
    }
    if (!existsSync(join(GENERATED_DATA_DIR, 'methodology.json'))) {
      errors.push('Missing generated Lens 15 slice: apps/playground/src/data/generated/methodology.json')
    }
    const manifestPath = join(GENERATED_DATA_DIR, 'slice-budget.json')
    if (!existsSync(manifestPath)) {
      errors.push('Missing slice-budget.json manifest')
    } else {
      const manifest = JSON.parse(readFileSync(manifestPath, 'utf-8')) as SliceBudgetManifest
      if (manifest.slices.length < 27) {
        errors.push(
          `Expected >= 27 tracked slices/shards (18 core + 6 timeline + 3 synthesis), got ${manifest.slices.length}`
        )
      }
      for (const slice of manifest.slices) {
        if (slice.bytes > MAX_ROUTE_SLICE_BYTES) {
          errors.push(`slice-budget.json reports oversized slice "${slice.fileName}": ${slice.bytes} B`)
        }
      }
    }
  }

  const distTimelineDir = join(DIST_DIR, 'data', 'timeline')
  if (!existsSync(distTimelineDir)) {
    errors.push('Missing built timeline shard directory: apps/playground/dist/data/timeline')
  } else {
    const shardFiles = readdirSync(distTimelineDir).filter((f) => /^sources-\d+\.json$/.test(f))
    if (shardFiles.length === 0) {
      errors.push('No timeline source shards (sources-*.json) found in apps/playground/dist/data/timeline')
    }
    for (const file of shardFiles) {
      const size = statSync(join(distTimelineDir, file)).size
      if (size > MAX_ROUTE_SLICE_BYTES) {
        errors.push(`Timeline shard "data/timeline/${file}" exceeds ${MAX_ROUTE_SLICE_BYTES} B (${size} B)`)
      }
    }
  }

  const distSynthesisDir = join(DIST_DIR, 'data', 'synthesis')
  if (!existsSync(distSynthesisDir)) {
    errors.push('Missing built synthesis shard directory: apps/playground/dist/data/synthesis')
  } else {
    const shardFiles = readdirSync(distSynthesisDir).filter((f) => /^findings-\d+\.json$/.test(f))
    if (shardFiles.length === 0) {
      errors.push('No synthesis finding shards (findings-*.json) found in apps/playground/dist/data/synthesis')
    }
    for (const file of shardFiles) {
      const size = statSync(join(distSynthesisDir, file)).size
      if (size > MAX_ROUTE_SLICE_BYTES) {
        errors.push(`Synthesis shard "data/synthesis/${file}" exceeds ${MAX_ROUTE_SLICE_BYTES} B (${size} B)`)
      }
    }
  }

  const basePath = normalizeBasePath(process.env.ASTRO_BASE)
  const builtFiles = collectFiles(DIST_DIR)
  const validRoutes = new Set<string>()
  for (const fullPath of builtFiles) {
    const rel = relative(DIST_DIR, fullPath).replace(/\\/g, '/')
    if (rel === 'index.html') {
      validRoutes.add(basePath)
    } else if (rel.endsWith('/index.html')) {
      const route = `/${rel.slice(0, -'/index.html'.length)}`
      validRoutes.add(basePath === '/' ? route : `${basePath}${route}`)
    } else {
      const route = `/${rel}`
      validRoutes.add(basePath === '/' ? route : `${basePath}${route}`)
    }
  }

  let scannedTextFiles = 0
  let checkedHtmlAnchors = 0

  for (const fullPath of builtFiles) {
    const rel = relative(DIST_DIR, fullPath).replace(/\\/g, '/')
    for (const blob of FORBIDDEN_RAW_BLOBS) {
      if (rel.endsWith(blob)) {
        errors.push(`Forbidden raw dist/views blob copied into dist: ${rel}`)
      }
    }

    if (!/\.(html|css|js|mjs|json|svg)$/i.test(rel)) continue
    scannedTextFiles += 1
    const content = readFileSync(fullPath, 'utf-8')
    for (const pattern of FORBIDDEN_PATTERNS) {
      if (pattern.regex.test(content)) {
        errors.push(`Forbidden ${pattern.label} detected in apps/playground/dist/${rel}`)
      }
    }
    if (/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i.test(content)) {
      errors.push(`Zero-PII email address detected in apps/playground/dist/${rel}`)
    }
    if (
      /<USER_REQUEST>|USER_EXPLICIT|ANTIGRAVITY_CSRF_TOKEN|FIREBASE_TOKEN|(?:API_KEY|SECRET_KEY)\s*=/i.test(content)
    ) {
      errors.push(`Zero-PII raw prompt or secret marker detected in apps/playground/dist/${rel}`)
    }

    if (rel.endsWith('.css') && basePath !== '/') {
      if (/url\(\s*['"]?\/fonts\//.test(content)) {
        errors.push(`Unprefixed /fonts/ URL detected in apps/playground/dist/${rel} for base=${basePath}`)
      }
    }

    if (rel.endsWith('.html')) {
      if (/\{\{[a-zA-Z0-9_]+\}\}/.test(content)) {
        errors.push(`Uninterpolated i18n template variable "{{...}}" detected in apps/playground/dist/${rel}`)
      }
      if (/\[(?:src|lens|link|kbd):[^\]]+\]/.test(content)) {
        errors.push(`Unrendered inline i18n token detected in apps/playground/dist/${rel}`)
      }
      for (const match of content.matchAll(/<link\b[^>]*>/gi)) {
        const tag = match[0]
        const hrefMatch = tag.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')/i)
        const href = hrefMatch?.[1] ?? hrefMatch?.[2] ?? ''
        if (!href?.startsWith('/')) continue
        const pathOnly = (href.split(/[?#]/)[0] ?? '/').replace(/\/+$/, '') || '/'
        if (!validRoutes.has(pathOnly)) {
          errors.push(`Broken <link> asset "${href}" (normalized "${pathOnly}") in apps/playground/dist/${rel}`)
        }
      }

      for (const match of content.matchAll(/<a\b[^>]*>/gi)) {
        const tag = match[0]
        const hrefMatch = tag.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')/i)
        const href = hrefMatch?.[1] ?? hrefMatch?.[2] ?? ''
        if (!href) continue
        checkedHtmlAnchors += 1

        if (href.startsWith('/')) {
          const pathOnly = (href.split(/[?#]/)[0] ?? '/').replace(/\/+$/, '') || '/'
          if (!validRoutes.has(pathOnly)) {
            errors.push(`Broken internal link "${href}" (normalized "${pathOnly}") in apps/playground/dist/${rel}`)
          }
          if (!/\bdata-astro-prefetch\b/i.test(tag)) {
            errors.push(`Internal link "${href}" missing data-astro-prefetch in apps/playground/dist/${rel}`)
          }
        } else if (/^https?:\/\//i.test(href) && /\btarget\s*=\s*(?:"_blank"|'_blank')/i.test(tag)) {
          const relMatch = tag.match(/\brel\s*=\s*(?:"([^"]*)"|'([^']*)')/i)
          const relAttr = relMatch?.[1] ?? relMatch?.[2] ?? ''
          if (!/\bnoopener\b/i.test(relAttr)) {
            errors.push(`External target="_blank" link "${href}" missing rel="noopener" in apps/playground/dist/${rel}`)
          }
        }
      }
    }
  }

  if (errors.length > 0) {
    console.error(`verify-build FAILED (${errors.length} issue(s)):`)
    for (const err of errors) {
      console.error(`  - ${err}`)
    }
    process.exit(1)
  }

  console.log(
    `verify-build PASSED (base=${basePath}): ${requiredHtml.length}/${requiredHtml.length} routes present (${liveLenses.length} live lens(es) + ${localizedRoutePaths.length} localized route(s) verified placeholder-free), ${checkedHtmlAnchors} HTML anchors verified (0 broken/unprefetched internal links), ${scannedTextFiles} built text assets scanned, 0 CDN/PII/local-path/i18n-token hits, all slices <= ${MAX_ROUTE_SLICE_BYTES.toLocaleString('en-US')} B.`
  )
}

main()
