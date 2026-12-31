import { buildOverviewData, buildSearchIndexData } from '../src/data/builders/overview.ts'
import { buildProgressData } from '../src/data/builders/progress.ts'
import { GENERATED_DATA_DIR, writeGeneratedSlice, writeSliceBudgetManifest } from '../src/data/builders/shared.ts'

const main = (): void => {
  const overview = buildOverviewData()
  const searchIndex = buildSearchIndexData()
  const progress = buildProgressData()

  const slices = [
    writeGeneratedSlice(GENERATED_DATA_DIR, 'overview.json', overview),
    writeGeneratedSlice(GENERATED_DATA_DIR, 'search-index.json', searchIndex),
    writeGeneratedSlice(GENERATED_DATA_DIR, 'progress.json', progress)
  ]
  const manifest = writeSliceBudgetManifest(GENERATED_DATA_DIR, slices)

  console.log(`Generated ${slices.length} observatory slice(s) into apps/playground/src/data/generated/:`)
  for (const slice of manifest.slices) {
    console.log(
      `  - ${slice.fileName}: ${slice.bytes.toLocaleString('en-US')} B (${slice.pctOfBudget}% of ${slice.maxBytes.toLocaleString('en-US')} B)`
    )
  }
  console.log(`Total serialized payload: ${manifest.totalBytes.toLocaleString('en-US')} B`)
}

main()
