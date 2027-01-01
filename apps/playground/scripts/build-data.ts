import { existsSync, readdirSync, unlinkSync } from 'node:fs'
import { join } from 'node:path'
import { buildCognitionData } from '../src/data/builders/cognition.ts'
import { buildCorporaData } from '../src/data/builders/corpora.ts'
import { buildEconomicsData } from '../src/data/builders/economics.ts'
import { buildEvolutionaryData } from '../src/data/builders/evolutionary.ts'
import { buildGuideData } from '../src/data/builders/guide.ts'
import { buildGuideRuData } from '../src/data/builders/guide-ru.ts'
import { buildLineageData } from '../src/data/builders/lineage.ts'
import { buildMacroData } from '../src/data/builders/macro.ts'
import { buildMethodologyData } from '../src/data/builders/methodology.ts'
import { buildOverviewData, buildSearchIndexData } from '../src/data/builders/overview.ts'
import { buildPeopleData } from '../src/data/builders/people.ts'
import { buildProgressData } from '../src/data/builders/progress.ts'
import { buildRoboticsData } from '../src/data/builders/robotics.ts'
import { buildSaasApocalypseData } from '../src/data/builders/saas-apocalypse.ts'
import {
  GENERATED_DATA_DIR,
  PUBLIC_SYNTHESIS_DATA_DIR,
  PUBLIC_TIMELINE_DATA_DIR,
  writeGeneratedSlice,
  writeSliceBudgetManifest
} from '../src/data/builders/shared.ts'
import { buildSoftwareHistoryData } from '../src/data/builders/software-history.ts'
import { buildSynthesisData } from '../src/data/builders/synthesis.ts'
import { buildTimelineData } from '../src/data/builders/timeline.ts'
import { buildTrajectoriesData } from '../src/data/builders/trajectories.ts'

const cleanStaleTimelineShards = (): void => {
  if (!existsSync(PUBLIC_TIMELINE_DATA_DIR)) return
  for (const file of readdirSync(PUBLIC_TIMELINE_DATA_DIR)) {
    if (/^sources-\d+\.json$/.test(file)) {
      unlinkSync(join(PUBLIC_TIMELINE_DATA_DIR, file))
    }
  }
}

const cleanStaleSynthesisShards = (): void => {
  if (!existsSync(PUBLIC_SYNTHESIS_DATA_DIR)) return
  for (const file of readdirSync(PUBLIC_SYNTHESIS_DATA_DIR)) {
    if (/^findings-\d+\.json$/.test(file)) {
      unlinkSync(join(PUBLIC_SYNTHESIS_DATA_DIR, file))
    }
  }
}

const main = (): void => {
  const overview = buildOverviewData()
  const searchIndex = buildSearchIndexData()
  const progress = buildProgressData()
  const lineage = buildLineageData()
  const economics = buildEconomicsData()
  const timeline = buildTimelineData()
  const corpora = buildCorporaData()
  const macro = buildMacroData()
  const trajectories = buildTrajectoriesData()
  const robotics = buildRoboticsData()
  const people = buildPeopleData()
  const cognition = buildCognitionData()
  const evolutionary = buildEvolutionaryData()
  const softwareHistory = buildSoftwareHistoryData()
  const saasApocalypse = buildSaasApocalypseData()
  const synthesis = buildSynthesisData()
  const methodology = buildMethodologyData()
  const guide = buildGuideData(
    {},
    {
      overview,
      progress,
      economics,
      corpora,
      macro,
      trajectories,
      robotics,
      people,
      cognition,
      evolutionary,
      softwareHistory,
      saas: saasApocalypse,
      methodology
    }
  )

  cleanStaleTimelineShards()
  cleanStaleSynthesisShards()

  const coreSlices = [
    writeGeneratedSlice(GENERATED_DATA_DIR, 'overview.json', overview),
    writeGeneratedSlice(GENERATED_DATA_DIR, 'search-index.json', searchIndex),
    writeGeneratedSlice(GENERATED_DATA_DIR, 'guide.json', guide),
    writeGeneratedSlice(GENERATED_DATA_DIR, 'progress.json', progress),
    writeGeneratedSlice(GENERATED_DATA_DIR, 'lineage.json', lineage),
    writeGeneratedSlice(GENERATED_DATA_DIR, 'economics.json', economics),
    writeGeneratedSlice(GENERATED_DATA_DIR, 'timeline.json', timeline.core),
    writeGeneratedSlice(GENERATED_DATA_DIR, 'corpora.json', corpora),
    writeGeneratedSlice(GENERATED_DATA_DIR, 'macro.json', macro),
    writeGeneratedSlice(GENERATED_DATA_DIR, 'trajectories.json', trajectories),
    writeGeneratedSlice(GENERATED_DATA_DIR, 'robotics.json', robotics),
    writeGeneratedSlice(GENERATED_DATA_DIR, 'people.json', people),
    writeGeneratedSlice(GENERATED_DATA_DIR, 'cognition.json', cognition),
    writeGeneratedSlice(GENERATED_DATA_DIR, 'evolutionary.json', evolutionary),
    writeGeneratedSlice(GENERATED_DATA_DIR, 'software-history.json', softwareHistory),
    writeGeneratedSlice(GENERATED_DATA_DIR, 'saas-apocalypse.json', saasApocalypse),
    writeGeneratedSlice(GENERATED_DATA_DIR, 'synthesis.json', synthesis.core),
    writeGeneratedSlice(GENERATED_DATA_DIR, 'methodology.json', methodology)
  ]

  const guideRu = buildGuideRuData()

  const slices = [
    ...coreSlices,
    writeGeneratedSlice(GENERATED_DATA_DIR, 'guide-ru.json', guideRu),
    ...timeline.shards.map((shard) =>
      writeGeneratedSlice(PUBLIC_TIMELINE_DATA_DIR, `sources-${shard.shardIndex}.json`, shard)
    ),
    ...synthesis.shards.map((shard) =>
      writeGeneratedSlice(PUBLIC_SYNTHESIS_DATA_DIR, `findings-${shard.shardIndex}.json`, shard)
    )
  ]
  const manifest = writeSliceBudgetManifest(GENERATED_DATA_DIR, slices)

  console.log(
    `Generated ${slices.length} observatory slice(s)/shard(s) (core -> src/data/generated/, timeline shards -> public/data/timeline/, synthesis shards -> public/data/synthesis/):`
  )
  for (const slice of manifest.slices) {
    console.log(
      `  - ${slice.fileName}: ${slice.bytes.toLocaleString('en-US')} B (${slice.pctOfBudget}% of ${slice.maxBytes.toLocaleString('en-US')} B)`
    )
  }
  console.log(`Total serialized payload: ${manifest.totalBytes.toLocaleString('en-US')} B`)
}

main()
