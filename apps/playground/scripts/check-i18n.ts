import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { GuidePayload } from '../src/data/builders/guide.ts'
import { GENERATED_DATA_DIR } from '../src/data/builders/shared.ts'
import { buildGuideTemplateVars } from '../src/features/guide/guide-vars.ts'
import { validateAllLocales } from '../src/i18n/validate.ts'

const main = (): void => {
  const guidePath = join(GENERATED_DATA_DIR, 'guide.json')
  const guide = JSON.parse(readFileSync(guidePath, 'utf-8')) as GuidePayload
  const knownVars = new Set(Object.keys(buildGuideTemplateVars(guide)))

  const result = validateAllLocales(knownVars)
  if (result.errors.length > 0) {
    console.error(`playground:i18n:check FAILED (${result.errors.length} issue(s)):`)
    for (const err of result.errors) {
      console.error(`  - ${err}`)
    }
    process.exit(1)
  }

  console.log(
    `playground:i18n:check PASSED: locales=[${result.localesChecked.join(', ')}], ${result.filesChecked} file(s), ${result.keysChecked} key(s), ${result.varsChecked} placeholder(s), ${result.citationsChecked} citation/link token(s), 0 errors.`
  )
}

main()
