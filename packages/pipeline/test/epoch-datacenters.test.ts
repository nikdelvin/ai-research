import { describe, expect, test } from 'bun:test'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { DataCenterFacility } from '@ai-research/schema'
import {
  buildFacilitySlug,
  createEpochDatacentersAdapter,
  createZipBuffer,
  detectZoningFriction,
  EPOCH_DATACENTERS_ZIP_URL,
  extractCoolingTechnologies,
  extractCountryIso2,
  extractRegionState,
  inferPowerSourceMix,
  mergeStagedRun,
  parseEpochOrgTag,
  parseEpochTagList,
  runAdapter,
  summarizeCoolingCatalog
} from '../src/index.ts'

const buildFixtureZip = (): Uint8Array => {
  const dcCsv = [
    'Name,Current H100 equivalents,Current power (MW),Current total capital cost (2025 USD billions),Owner,Users,Selected Sources,Calculations sheet,Project,Current chip types,All chip types,Investors,Construction companies,Energy companies,Country,Address',
    '"Colossus 2",1000000,1000,40.5,"SpaceXAI #confident","Anthropic #confident, Cursor #confident, SpaceXAI #confident","Air Permit Application; gas turbine cluster","","","B200","B200,B300","","","MLGW","United States","5420 Tulane Rd, Memphis, TN 38109"',
    '"OpenAI Stargate New Mexico",0,0,0.4,"Oracle #confident","OpenAI #confident","Stormwater Permitting","","Stargate #confident","","GB300","","","Bloom Energy","United States",""',
    '"DayOne Nusajaya",200000,150,5.2,"","","","","","H200","H200","","","","Malaysia",""',
    '"AWS New Albany",300000,200,8.1,"Amazon #confident","","https://example.org","","","Trainium2","Trainium2","","","","United States","13360 Miller Rd NW"'
  ].join('\n')

  const tlCsv = [
    'Data center,Date,Construction status,Buildings operational,IT power (MW),Power (MW),H100 equivalents,Performance (8-bit OP/s),Total capital cost (2025 USD billions),Compute cost (2025 USD billions),Construction cost (2025 USD billions),Annual operating cost (2025 USD billions),Water use (MGD),Current H100 equivalents (from Data center)',
    '"Colossus 2",2025-02-28,"Land clearing begins.",0,0,0,0,0,0,0,0,0,,1000000',
    '"Colossus 2",2026-01-15,"121 air-cooled chillers installed and dry cooling air-cooled condensers online.",1,1000,1300,1000000,1,40.5,35,5.5,2,2.5,1000000',
    '"Colossus 2",2027-06-01,"Phase 2 expansion with gas turbines.",2,1600,2080,1600000,1.6,64.0,55,9.0,3.2,3.0,1000000',
    '"OpenAI Stargate New Mexico",2026-02-01,"Foundation work begins.",0,0,0,0,0,0.4,0,0.4,0,,0',
    '"OpenAI Stargate New Mexico",2028-01-01,"Estimated completion with cooling towers.",2,1200,1560,1500000,1.5,52.0,45,7.0,2.5,0.02,0',
    '"DayOne Nusajaya",2024-06-01,"Phase 1 operational.",1,150,195,200000,0.2,5.2,4,1.2,0.3,,200000',
    '"AWS New Albany",2024-05-01,"Middle campus operational.",1,200,260,300000,0.3,8.1,6,2.1,0.5,,300000'
  ].join('\n')

  const cqCsv = [
    'Handle,Date,Chip type,Number of Units,Chip type source,Number of Units source,Owner,User,Notes,Data center,Timeline',
    '"B200@C2",2026-01-15,"B200",100000,"Est","Est","SpaceXAI","Anthropic","","Colossus 2","2026-01-15"',
    '"GB300@NM",2028-01-01,"GB300",50000,"Est","Est","Oracle","OpenAI","","OpenAI Stargate New Mexico","2028-01-01"'
  ].join('\n')

  const chillersCsv = [
    'Model,Manufacturer,Type,Cooling capacity (kW)',
    'C1,Acme,Air-cooled,500',
    'C2,Acme,Water-cooled,2500'
  ].join('\n')

  const towersCsv = [
    'Model,Manufacturer,Cooling capacity (stated, kW),Cooling capacity (central estimate, kW)',
    'T1,BAC,"1,000",1000',
    'T2,BAC,"5,000",5000'
  ].join('\n')

  return createZipBuffer({
    'data_centers.csv': dcCsv,
    'data_center_timelines.csv': tlCsv,
    'data_center_chip_quantities.csv': cqCsv,
    'data_center_chillers.csv': chillersCsv,
    'data_center_cooling_towers.csv': towersCsv
  })
}

const seedTmpRoot = (root: string): void => {
  const regDir = join(root, 'data/registries')
  const obsDir = join(root, 'data/observations')
  const macroDir = join(root, 'data/macro')
  const auditDir = join(root, 'data/audits')
  const corporaDir = join(root, 'data/corpora')
  for (const d of [regDir, obsDir, macroDir, auditDir, corporaDir]) {
    Bun.spawnSync(['mkdir', '-p', d])
  }
  writeFileSync(
    join(regDir, 'orgs.yaml'),
    [
      '- id: xai\n  name: xAI',
      '- id: anthropic\n  name: Anthropic',
      '- id: cursor\n  name: Cursor',
      '- id: oracle\n  name: Oracle',
      '- id: openai\n  name: OpenAI',
      '- id: amazon\n  name: Amazon',
      '- id: other-industry\n  name: Other Industry'
    ].join('\n')
  )
  writeFileSync(
    join(regDir, 'aliases.yaml'),
    [
      '- canonical_id: xai\n  entity_type: org\n  provider_id: epoch-datacenters\n  external_id: SpaceXAI',
      '- canonical_id: anthropic\n  entity_type: org\n  provider_id: epoch-datacenters\n  external_id: Anthropic',
      '- canonical_id: cursor\n  entity_type: org\n  provider_id: epoch-datacenters\n  external_id: Cursor',
      '- canonical_id: oracle\n  entity_type: org\n  provider_id: epoch-datacenters\n  external_id: Oracle',
      '- canonical_id: openai\n  entity_type: org\n  provider_id: epoch-datacenters\n  external_id: OpenAI',
      '- canonical_id: amazon\n  entity_type: org\n  provider_id: epoch-datacenters\n  external_id: Amazon'
    ].join('\n')
  )
  writeFileSync(join(regDir, 'models.yaml'), '[]\n')
  writeFileSync(join(regDir, 'models-tier2.jsonl'), '')
  writeFileSync(join(regDir, 'benchmarks.yaml'), '[]\n')
  writeFileSync(join(regDir, 'fields.yaml'), '[]\n')
  writeFileSync(join(corporaDir, 'sources.yaml'), '[]\n')
  writeFileSync(join(obsDir, 'sources.jsonl'), '')
  writeFileSync(join(macroDir, 'data-centers.jsonl'), '')
  writeFileSync(join(auditDir, 'prisma-logs.jsonl'), '')
}

describe('epoch-datacenters adapter and pure helpers', () => {
  test('parses org/user tags, countries, regions, cooling, power mix, and zoning friction cleanly', () => {
    expect(parseEpochOrgTag('SpaceXAI #confident')).toEqual({ name: 'SpaceXAI', confidence: 'confident' })
    expect(parseEpochOrgTag('Oracle #likely')).toEqual({ name: 'Oracle', confidence: 'likely' })
    expect(parseEpochOrgTag('Meta #speculative')).toEqual({ name: 'Meta', confidence: 'speculative' })
    expect(parseEpochOrgTag('Google')).toEqual({ name: 'Google', confidence: 'confident' })
    expect(parseEpochOrgTag('')).toEqual({ name: null, confidence: 'unreported' })
    expect(parseEpochTagList('Anthropic #confident, Cursor #likely')).toEqual([
      { name: 'Anthropic', confidence: 'confident' },
      { name: 'Cursor', confidence: 'likely' }
    ])

    expect(extractCountryIso2('United States')).toBe('US')
    expect(extractCountryIso2('United Arab Emirates')).toBe('AE')
    expect(extractRegionState('CoreWeave Lancaster Greenfield site', 'US', '216 Greenfield Rd, Lancaster, PA \n')).toBe(
      'PA'
    )
    expect(extractRegionState('Meta Kuna', 'US', '601 Kuna Mora Rd,  Kuna ID 83634')).toBe('ID')
    expect(extractRegionState('AWS New Albany', 'US', '13360 Miller Rd NW')).toBe('OH')
    expect(extractRegionState('Stream Phoenix', 'US', '2950 S. Litchfield Road')).toBe('AZ')
    expect(extractRegionState('OpenAI Stargate Michigan', 'US', '')).toBe('MI')
    expect(extractRegionState('DayOne Nusajaya', 'MY', '')).toBe('Johor')
    expect(buildFacilitySlug('CoreWeave Dalton 1 & 2')).toBe('dc-coreweave-dalton-1-2')

    const cooling = extractCoolingTechnologies([
      '121 air-cooled chillers installed.',
      'Dry cooling air-cooled condensers added next to cooling towers.'
    ])
    expect(cooling.technologies).toEqual(['air_cooled_chiller', 'cooling_tower_evaporative', 'dry_cooling_condenser'])
    expect(cooling.notes).toContain('air-cooled chillers')

    expect(inferPowerSourceMix('', '', ['clearing away a parking lot and solar'])).toEqual([])
    expect(inferPowerSourceMix('MLGW', '', ['10 natural gas turbines installed'])).toEqual(['grid', 'natural_gas'])
    expect(inferPowerSourceMix('MLGW', 'July 2025 Permit for Gas Turbines', [])).toEqual(['grid', 'natural_gas'])
    expect(inferPowerSourceMix('', '', ['Talen Energy nuclear power plant'])).toEqual(['nuclear_ppa'])

    expect(detectZoningFriction('Air Permit Application and Stormwater Permitting')).toBe(false)
    expect(detectZoningFriction('Southern Environmental Law Center Gas Permit Appeal')).toBe(true)
    expect(detectZoningFriction('Local council enacted a zoning moratorium after protest')).toBe(true)

    const cat = summarizeCoolingCatalog(
      [
        { Type: 'Air-cooled', 'Cooling capacity (kW)': '500' },
        { Type: 'Water-cooled', 'Cooling capacity (kW)': '2500' }
      ],
      [{ 'Cooling capacity (central estimate, kW)': '1000' }]
    )
    expect(cat.chillersCount).toBe(2)
    expect(cat.chillersAirCooled).toBe(1)
    expect(cat.chillersWaterCooled).toBe(1)
    expect(cat.chillerKwMin).toBe(500)
    expect(cat.chillerKwMax).toBe(2500)
    expect(cat.towersCount).toBe(1)
  })

  test('reconciles IT vs total facility power, greenfield 0-MW, blank owner, aliases, and replays offline with 0 diffs', async () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-epoch-dc-'))
    try {
      seedTmpRoot(tmp)
      const zipBytes = buildFixtureZip()
      const adapter = createEpochDatacentersAdapter({ zipUrl: EPOCH_DATACENTERS_ZIP_URL })
      const fixedNow = () => new Date('2026-12-26T06:00:00Z')

      const run1 = await runAdapter(adapter, {
        rootDir: tmp,
        nowFn: fixedNow,
        runId: 'run-epoch-dc-1',
        fetchFn: async () =>
          new Response(new Uint8Array(zipBytes), {
            status: 200,
            headers: { 'content-type': 'application/zip' }
          })
      })
      expect(run1.status).toBe('completed')
      if (run1.status !== 'completed') return
      expect(run1.staged.manifest.unresolvedAliasCount).toBe(0)

      const merged = mergeStagedRun(tmp, 'run-epoch-dc-1', { apply: true })
      expect(merged.ok).toBe(true)

      const rows = run1.staged.tableDiffs.find((d) => d.table === 'data_centers')
      expect(rows?.added.length).toBe(4)

      const stagedText = await Bun.file(join(tmp, 'data/macro/data-centers.jsonl')).text()
      const parsed = stagedText
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as DataCenterFacility)

      const colossus = parsed.find((r) => r.facility_id === 'dc-colossus-2')
      expect(colossus?.owner_org_id).toBe('xai')
      expect(colossus?.owner_confidence).toBe('confident')
      expect(colossus?.tenant_org_ids).toEqual(['anthropic', 'cursor', 'xai'])
      expect(colossus?.operator_org_id).toBe('anthropic')
      expect(colossus?.status).toBe('operational')
      expect(colossus?.current_it_power_mw).toBe(1000)
      expect(colossus?.current_power_capacity_mw).toBe(1300)
      expect(colossus?.planned_it_power_mw).toBe(1600)
      expect(colossus?.power_capacity_mw).toBe(2080)
      expect(colossus?.pue_est).toBe(1.3)
      expect(colossus?.water_usage_m_gal_yr).toBe(1095)
      expect(colossus?.actual_online_date).toBe('2026-01-15')
      expect(colossus?.target_online_date).toBe('2027-06-01')
      expect(colossus?.zoning_friction_flag).toBe(false)

      const stargate = parsed.find((r) => r.facility_id === 'dc-openai-stargate-new-mexico')
      expect(stargate?.status).toBe('under_construction')
      expect(stargate?.current_power_capacity_mw).toBe(0)
      expect(stargate?.power_capacity_mw).toBe(1560)
      expect(stargate?.actual_online_date).toBeNull()
      expect(stargate?.target_online_date).toBe('2028-01-01')
      expect(stargate?.region_state).toBe('NM')
      expect(stargate?.project_name).toBe('Stargate')
      expect(stargate?.water_usage_m_gal_yr).toBe(7.3)

      const dayone = parsed.find((r) => r.facility_id === 'dc-dayone-nusajaya')
      expect(dayone?.owner_org_id).toBe('other-industry')
      expect(dayone?.owner_confidence).toBe('unreported')
      expect(dayone?.operator_org_id).toBeNull()
      expect(dayone?.country_iso2).toBe('MY')
      expect(dayone?.region_state).toBe('Johor')

      const run2 = await runAdapter(adapter, {
        rootDir: tmp,
        mode: 'offline',
        dryRun: true,
        nowFn: () => new Date('2026-12-27T06:00:00Z'),
        runId: 'run-epoch-dc-2'
      })
      expect(run2.status).toBe('completed')
      if (run2.status !== 'completed') return
      for (const diff of run2.staged.tableDiffs) {
        if (diff.table === 'prisma_logs') continue
        expect(diff.added.length).toBe(0)
        expect(diff.updated.length).toBe(0)
        expect(diff.conflicts.length).toBe(0)
      }
      expect(run2.staged.manifest.unresolvedAliasCount).toBe(0)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })
})
