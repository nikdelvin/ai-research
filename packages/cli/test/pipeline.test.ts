import { Database } from 'bun:sqlite'
import { describe, expect, test } from 'bun:test'
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { parquetReadObjects } from 'hyparquet'
import { buildDatabase } from '../src/db-builder.ts'
import { exportParquet } from '../src/parquet-exporter.ts'
import { validateDataset } from '../src/validator.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

describe('@ai-research/cli validation, SQLite FTS5, and Parquet round-trip', () => {
  test('canonical repository data/ passes full 4-pass validation with zero errors', () => {
    const report = validateDataset(REPO_ROOT)
    if (!report.ok) {
      console.error(report.errors)
    }
    expect(report.ok).toBe(true)
    expect(report.errors.length).toBe(0)
    expect(report.totalRows).toBeGreaterThanOrEqual(250)
    expect(report.counts.eras).toBe(5)
    expect(report.counts.fields).toBe(28)
    expect(report.counts.blockers).toBe(13)
    expect(report.counts.regimes).toBe(5)
    expect(report.counts.historical_bubbles).toBe(8)
    expect(report.counts.long_waves).toBe(7)
    expect(report.counts.supply_chokepoints).toBe(16)
  })

  test('validator hard-fails on duplicate IDs, dangling FKs, and cyclic parent_model_id', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-neg-'))
    try {
      cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })

      // 1. Inject duplicate org ID
      const orgsPath = join(tmp, 'data/registries/orgs.yaml')
      const origOrgs = readFileSync(orgsPath, 'utf-8')
      writeFileSync(
        orgsPath,
        `${origOrgs}\n- id: openai\n  name: "Duplicate OpenAI"\n  org_type: frontier_lab\n  country_iso2: US\n`
      )
      const dupReport = validateDataset(tmp)
      expect(dupReport.ok).toBe(false)
      expect(dupReport.errors.some((e) => e.pass === 'uniqueness' && e.table === 'orgs')).toBe(true)

      // Restore orgs, inject dangling FK in families.yaml
      writeFileSync(orgsPath, origOrgs)
      const famPath = join(tmp, 'data/registries/families.yaml')
      const origFam = readFileSync(famPath, 'utf-8')
      writeFileSync(
        famPath,
        `${origFam}\n- id: ghost-family\n  org_id: non-existent-org\n  name: "Ghost"\n  architecture_lineage: decoder_dense\n  first_release_date: "2026-01-01"\n`
      )
      const fkReport = validateDataset(tmp)
      expect(fkReport.ok).toBe(false)
      expect(fkReport.errors.some((e) => e.pass === 'foreign_key' && e.table === 'families')).toBe(true)

      // Restore families, inject cyclic parent_model_id in models.yaml
      writeFileSync(famPath, origFam)
      const modelsPath = join(tmp, 'data/registries/models.yaml')
      const origModels = readFileSync(modelsPath, 'utf-8')
      writeFileSync(
        modelsPath,
        `${origModels}
- id: openai/cycle-a
  family_id: gpt
  org_id: openai
  era_id: epoch-4-rlvr-agents-computer-use
  tier: 1
  name: "Cycle A"
  release_date: "2026-01-01"
  parent_model_id: openai/cycle-b
  modality_class: llm_text
  input_modalities: [text]
  output_modalities: [text]
  openness_level: L0_closed_api
  license_spdx: "Proprietary"
- id: openai/cycle-b
  family_id: gpt
  org_id: openai
  era_id: epoch-4-rlvr-agents-computer-use
  tier: 1
  name: "Cycle B"
  release_date: "2026-01-02"
  parent_model_id: openai/cycle-a
  modality_class: llm_text
  input_modalities: [text]
  output_modalities: [text]
  openness_level: L0_closed_api
  license_spdx: "Proprietary"
`
      )
      const cycleReport = validateDataset(tmp)
      expect(cycleReport.ok).toBe(false)
      expect(cycleReport.errors.some((e) => e.pass === 'policy' && e.message.includes('Cyclic'))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('buildDatabase and exportParquet produce verified SQLite FTS5, Croissant FAIR metadata, and readable Parquet files', async () => {
    const tmpDist = mkdtempSync(join(tmpdir(), 'ai-research-dist-'))
    try {
      const dbResult = buildDatabase(REPO_ROOT, tmpDist)
      expect(existsSync(dbResult.dbPath)).toBe(true)
      expect(existsSync(dbResult.croissantPath)).toBe(true)
      expect(dbResult.ftsIndexedRows).toBeGreaterThanOrEqual(200)
      expect(dbResult.viewsWritten.length).toBe(6)

      const db = new Database(dbResult.dbPath, { readonly: true })
      try {
        const skydiveHits = db
          .query(`SELECT entity_type, entity_id FROM search_index WHERE search_index MATCH 'Skydive'`)
          .all()
        expect(skydiveHits.length).toBeGreaterThanOrEqual(2)

        const spofHits = db
          .query(`SELECT entity_type, entity_id FROM search_index WHERE search_index MATCH 'Zeiss OR Ajinomoto'`)
          .all()
        expect(spofHits.length).toBeGreaterThanOrEqual(2)

        const topFields = db
          .query(`SELECT id, rlvr_verifiability_score_1_5 FROM v_field_capability_matrix LIMIT 5`)
          .all() as { id: string; rlvr_verifiability_score_1_5: number }[]
        expect(topFields.length).toBe(5)
        expect(topFields.some((f) => f.id === 'field/software-engineering')).toBe(true)
      } finally {
        db.close()
      }

      // Verify Croissant JSON-LD structure
      const croissant = JSON.parse(readFileSync(dbResult.croissantPath, 'utf-8')) as {
        '@type': string
        distribution: unknown[]
      }
      expect(croissant['@type']).toBe('sc:Dataset')
      expect(croissant.distribution.length).toBeGreaterThanOrEqual(35)

      // Export Parquet and round-trip verify with hyparquet
      const pqResult = exportParquet(REPO_ROOT, join(tmpDist, 'parquet'))
      expect(pqResult.files.length).toBeGreaterThanOrEqual(15)

      for (const file of pqResult.files) {
        const rawBytes = readFileSync(file.path)
        const arrayBuffer = rawBytes.buffer.slice(rawBytes.byteOffset, rawBytes.byteOffset + rawBytes.byteLength)
        const readRows = await parquetReadObjects({ file: arrayBuffer })
        expect(readRows.length).toBe(file.rows)
      }
    } finally {
      rmSync(tmpDist, { recursive: true, force: true })
    }
  })
})
