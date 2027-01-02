import { cpSync, existsSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { PLAYGROUND_ROOT } from '../src/data/builders/shared.ts'

const LOCALES_DIR = join(PLAYGROUND_ROOT, 'src', 'i18n', 'locales')
const LOCALE_CODE_RE = /^[a-z]{2}(?:-[a-z]{2})?$/

const main = (): void => {
  const rawCode = process.argv[2]?.trim().toLowerCase() ?? ''
  if (!LOCALE_CODE_RE.test(rawCode)) {
    console.error('Usage: bun run playground:i18n:new <lang>  (e.g. es, de, zh, fr, pt-br)')
    process.exit(1)
  }
  const sourceDir = join(LOCALES_DIR, 'en')
  const targetDir = join(LOCALES_DIR, rawCode)
  if (existsSync(targetDir)) {
    console.error(`Locale directory already exists: apps/playground/src/i18n/locales/${rawCode}`)
    process.exit(1)
  }

  mkdirSync(targetDir, { recursive: true })
  cpSync(sourceDir, targetDir, { recursive: true })

  console.log(`Scaffolded apps/playground/src/i18n/locales/${rawCode}/ from en/.`)
  console.log('Next steps:')
  console.log(
    `  1. Translate JSON values inside apps/playground/src/i18n/locales/${rawCode}/ (keep {{vars}} & [src:/lens:] tokens).`
  )
  console.log(`  2. Register "${rawCode}" in src/i18n/locales.ts and add its static JSON imports in src/i18n/load.ts.`)
  console.log('  3. Run: bun run playground:i18n:check && bun run playground:ci && bun run playground:pages')
}

main()
