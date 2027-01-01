import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { LENSES } from '../src/config/lenses.ts'
import {
  GENERATED_DATA_DIR,
  MAX_ROUTE_SLICE_BYTES,
  PLAYGROUND_ROOT,
  type SliceBudgetManifest
} from '../src/data/builders/shared.ts'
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

  const requiredHtml = [
    join(DIST_DIR, 'index.html'),
    ...LENSES.map((lens) => join(DIST_DIR, 'lens', lens.slug, 'index.html'))
  ]
  for (const htmlPath of requiredHtml) {
    if (!existsSync(htmlPath)) {
      errors.push(`Missing built route HTML: ${htmlPath.replace(PLAYGROUND_ROOT, 'apps/playground')}`)
    }
  }

  const liveLenses = LENSES.filter((lens) => lens.status === 'live')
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
    const manifestPath = join(GENERATED_DATA_DIR, 'slice-budget.json')
    if (!existsSync(manifestPath)) {
      errors.push('Missing slice-budget.json manifest')
    } else {
      const manifest = JSON.parse(readFileSync(manifestPath, 'utf-8')) as SliceBudgetManifest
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

  const builtFiles = collectFiles(DIST_DIR)
  let scannedTextFiles = 0

  for (const fullPath of builtFiles) {
    const rel = fullPath.replace(`${DIST_DIR}/`, '')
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
  }

  if (errors.length > 0) {
    console.error(`verify-build FAILED (${errors.length} issue(s)):`)
    for (const err of errors) {
      console.error(`  - ${err}`)
    }
    process.exit(1)
  }

  console.log(
    `verify-build PASSED: ${requiredHtml.length}/16 routes present (${liveLenses.length} live lens(es) verified placeholder-free), ${scannedTextFiles} built text assets scanned, 0 CDN/PII/local-path hits, all slices <= ${MAX_ROUTE_SLICE_BYTES.toLocaleString('en-US')} B.`
  )
}

main()
