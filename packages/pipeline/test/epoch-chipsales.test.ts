import { describe, expect, test } from 'bun:test'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { GlobalComputeSupply } from '@ai-research/schema'
import {
  buildChipSupplyRecordId,
  cleanEpochNotes,
  createEpochChipsalesAdapter,
  createZipBuffer,
  dateToPeriodQuarter,
  EPOCH_CHIPSALES_ZIP_URL,
  mergeStagedRun,
  normalizeChipGeneration,
  parsePositiveOrNull,
  runAdapter
} from '../src/index.ts'

const buildFixtureZip = (): Uint8Array => {
  const chipTypesCsv = [
    'Name,ML Hardware (linked),Designer,Primarily for Chinese market,TDP (W) (from ML Hardware (linked)),16-bit FLOP/s,8-bit OP/s,Notes,Memory,Memory bandwidth,H100e,Cost per chip (approx.),Release date,Unofficial estimated TDP (W)',
    'H100,Nvidia H100,Nvidia,,700,,,1.0,80,3350,1.0,25000,,',
    'H200,Nvidia H200,Nvidia,,700,,,1.0,141,4800,1.0,25000,,',
    'R200,Nvidia Rubin,Nvidia,,2300,,,,288,22000,8.84,40000,,',
    'Instinct MI300X,AMD MI300X,AMD,,750,,,,192,5300,1.32,12500,,',
    'TPU v4,Google TPU v4,Google,,340,,,,32,1200,0.139,3900,,',
    'TPU v8i,Google TPU v8i,Google,,,,,,192,4800,1.1,10000,,',
    'Trainium1,Amazon Trainium1,Amazon,,,,,,32,820,0.212,,,300.0',
    'Siyuan 590,Cambricon Siyuan 590,Cambricon,True,200,,,,64,1200,0.2587,,,',
    'Ascend 950PR,Huawei Ascend 950PR,Huawei,True,,,,,,1600,0.505,,,'
  ].join('\n')

  const flowCsv = [
    'Name,Chip manufacturer,Start date,End date,Incomplete,Number of Units,Number of Units (5th percentile),Number of Units (95th percentile),Compute estimate in H100e (median),H100e (5th percentile),H100e (95th percentile),Source / Link,Notes,Chip type,Last Modified By,Last Modified,Chip type (linked),Chip TDP (W),Total TDP (W),Total TDP (W) (5th percentile),Total TDP (W) (95th percentile),Chip Cost (Linked),Chip Cost (USD),Cost Estimate (USD)',
    '"Q4 2022 - TPU v4",Google,2022-10-01,2022-12-31,,66441,50000,80000,9232.0,7000.0,11000.0,,"Estimates generated on: 11-24-2026 16:42","TPU v4",Bot,2026-11-24,"TPU v4",340,22589940,17000000,27200000,3389,3389,225168549',
    '"Q1 2024 - MI300X",AMD,2024-01-01,2024-03-31,,50000,40000,60000,66000.0,52800.0,79200.0,,"Estimates generated on: 11-24-2026 16:42","MI300X",Bot,2026-11-24,"Instinct MI300X",750,37500000,30000000,45000000,12500,12500,625000000',
    '"Q1 2024 - Trainium1",Amazon,2024-01-01,2024-03-31,,110000,90000,130000,23345.0,19000.0,27500.0,,"Estimates generated on: 11-24-2026 16:42","Trainium1",Bot,2026-11-24,"Trainium1",,33000000,27000000,39000000,0,0,0',
    '"2024 Q1 - Siyuan 590",Cambricon,2024-01-01,2024-03-31,,547,400,700,142.0,104.0,181.0,"https://docs.example.org/cambricon","Estimates generated on: 11-24-2026 16:42","Siyuan 590",Bot,2026-11-24,"Siyuan 590",200,109400,80000,140000,0,0,0',
    '"Q2 2026 - TPU v8i",Google,2026-04-01,2026-06-30,,10000,8000,12000,11000.0,8800.0,13200.0,,"Estimates generated on: 11-24-2026 16:42","TPU v8i",Bot,2026-11-24,"TPU v8i",,0,0,0,10000,10000,100000000',
    '"Q2 2026 - Ascend 950PR",Huawei,2026-04-01,2026-06-30,,20000,15000,25000,10106.0,7500.0,12600.0,,"Estimates generated on: 11-24-2026 16:42","Ascend 950PR",Bot,2026-11-24,"Ascend 950PR",,0,0,0,0,0,0',
    '"Q3 2026 - H100/H200",Nvidia,2026-07-01,2026-09-30,,100000,85000,115000,100000.0,85000.0,115000.0,,"Estimates generated on: 11-24-2026 16:42","H100/H200",Bot,2026-11-24,"H100",700,70000000,59500000,80500000,25000,25000,2500000000',
    '"Q4 2026 - H100/H200",Nvidia,2026-10-01,2026-12-31,True,25000,20000,30000,25000.0,20000.0,30000.0,,"Incomplete: fiscal Q ending 10/25/2026. Estimates generated on: 11-24-2026 16:42","H100/H200",Bot,2026-11-24,"H200",700,17500000,14000000,21000000,25000,25000,625000000',
    '"Q4 2026 - R200",Nvidia,2026-10-01,2026-12-31,True,55000,40000,70000,486200.0,350000.0,620000.0,,"Incomplete: fiscal Q ending 10/25/2026. Estimates generated on: 11-24-2026 16:42","Rubin",Bot,2026-11-24,"R200",2300,126500000,92000000,161000000,40000,40000,2200000000'
  ].join('\n')

  const cumCsv = [
    'Name,Start date,End date,Chip manufacturer,Chip type (linked),Chip type,Number of units (median),Number of units (5th percentile),Number of units (95th percentile),H100e compute power (median),H100e compute power (5th percentile),H100e compute power (95th percentile),Chip H100e,Chip TDP (W),Notes,Total TDP (W) (median),Total TDP (W) (5th percentile),Total TDP (W) (95th percentile),Incomplete,Unofficial estimated TDP (W)',
    '"MI300X Q1 2024 to Q1 2024",2024-01-01,2024-03-31,AMD,"Instinct MI300X","Instinct MI300X",50000,40000,60000,66000,52800,79200,1.32,750,"Estimates generated on: 11-24-2026 16:42",37500000,30000000,45000000,,',
    '"MI300X Q1 2024 to Q2 2024",2024-04-01,2024-06-30,AMD,"Instinct MI300X","Instinct MI300X",50000,40000,60000,66000,52800,79200,1.32,750,"",37500000,30000000,45000000,,',
    '"Trainium1 Q1 2024 to Q1 2024",2024-01-01,2024-03-31,Amazon,"Trainium1","Trainium1",110000,90000,130000,23345,19000,27500,0.212,,"",33000000,27000000,39000000,,300',
    '"Trainium1 Q1 2024 to Q2 2024",2024-04-01,2024-06-30,Amazon,"Trainium1","Trainium1",110000,90000,130000,23345,19000,27500,0.212,,"",33000000,27000000,39000000,,300',
    '"Siyuan 590 Q1 2024 to Q1 2024",2024-01-01,2024-03-31,Cambricon,"Siyuan 590","Siyuan 590",547,400,700,142,104,181,0.2587,200,"",109400,80000,140000,,',
    '"TPU v8i Q2 2026 to Q2 2026",2026-04-01,2026-06-30,Google,"TPU v8i","TPU v8i",10000,8000,12000,11000,8800,13200,1.1,,"",0,0,0,,',
    '"Ascend 950PR Q2 2026 to Q2 2026",2026-04-01,2026-06-30,Huawei,"Ascend 950PR","Ascend 950PR",20000,15000,25000,10106,7500,12600,0.505,,"",0,0,0,,',
    '"H100/H200 Q3 2026",2026-07-01,2026-09-30,Nvidia,"H100","H100/H200",100000,85000,115000,100000,85000,115000,1.0,700,"",70000000,59500000,80500000,,',
    '"H100/H200 Q4 2026",2026-10-01,2026-12-31,Nvidia,"H100","H100/H200",125000,105000,145000,125000,105000,145000,1.0,700,"",87500000,73500000,101500000,True,',
    '"R200 Q4 2026",2026-10-01,2026-12-31,Nvidia,"R200","Rubin",55000,40000,70000,486200,350000,620000,8.84,2300,"",126500000,92000000,161000000,True,'
  ].join('\n')

  const staleDesignerCsv = [
    'Name,End date,Chip manufacturer,H100e compute power (median)',
    '"Nvidia stale",2026-09-30,Nvidia,1'
  ].join('\n')

  return createZipBuffer({
    'chip_types.csv': chipTypesCsv,
    'timelines_by_chip.csv': flowCsv,
    'cumulative_timelines.csv': cumCsv,
    'cumulative_timelines_by_designer.csv': staleDesignerCsv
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
      '- id: nvidia\n  name: Nvidia',
      '- id: alphabet\n  name: Alphabet',
      '- id: amd\n  name: AMD',
      '- id: amazon\n  name: Amazon',
      '- id: huawei\n  name: Huawei',
      '- id: cambricon\n  name: Cambricon'
    ].join('\n')
  )
  writeFileSync(
    join(regDir, 'aliases.yaml'),
    [
      '- canonical_id: nvidia\n  entity_type: org\n  provider_id: epoch-chipsales\n  external_id: Nvidia',
      '- canonical_id: alphabet\n  entity_type: org\n  provider_id: epoch-chipsales\n  external_id: Google',
      '- canonical_id: amd\n  entity_type: org\n  provider_id: epoch-chipsales\n  external_id: AMD',
      '- canonical_id: amazon\n  entity_type: org\n  provider_id: epoch-chipsales\n  external_id: Amazon',
      '- canonical_id: huawei\n  entity_type: org\n  provider_id: epoch-chipsales\n  external_id: Huawei',
      '- canonical_id: cambricon\n  entity_type: org\n  provider_id: epoch-chipsales\n  external_id: Cambricon'
    ].join('\n')
  )
  writeFileSync(join(regDir, 'models.yaml'), '[]\n')
  writeFileSync(join(regDir, 'models-tier2.jsonl'), '')
  writeFileSync(join(regDir, 'benchmarks.yaml'), '[]\n')
  writeFileSync(join(regDir, 'fields.yaml'), '[]\n')
  writeFileSync(join(corporaDir, 'sources.yaml'), '[]\n')
  writeFileSync(join(obsDir, 'sources.jsonl'), '')
  writeFileSync(join(macroDir, 'chip-supply.jsonl'), '')
  writeFileSync(join(auditDir, 'prisma-logs.jsonl'), '')
}

describe('epoch-chipsales adapter and pure helpers', () => {
  test('normalizes quarters, chip names, positive sentinels, record IDs, and notes cleanly', () => {
    expect(dateToPeriodQuarter('2022-03-31')).toBe('2022-Q1')
    expect(dateToPeriodQuarter('2024-06-30')).toBe('2024-Q2')
    expect(dateToPeriodQuarter('2026-09-30')).toBe('2026-Q3')
    expect(dateToPeriodQuarter('2026-12-31')).toBe('2026-Q4')
    expect(() => dateToPeriodQuarter('2026-10-25')).toThrow()

    expect(normalizeChipGeneration('MI300X', 'Instinct MI300X')).toBe('Instinct MI300X')
    expect(normalizeChipGeneration('H100/H200', 'H100')).toBe('H100/H200')
    expect(normalizeChipGeneration('H100/H200', 'H200')).toBe('H100/H200')
    expect(normalizeChipGeneration('Rubin', 'R200')).toBe('Rubin (R200)')

    expect(parsePositiveOrNull('0')).toBeNull()
    expect(parsePositiveOrNull('')).toBeNull()
    expect(parsePositiveOrNull('-5')).toBeNull()
    expect(parsePositiveOrNull('300.0')).toBe(300)

    expect(buildChipSupplyRecordId('nvidia', 'Rubin (R200)', '2026-Q4')).toBe('cs-epoch-nvidia-rubin-r200-2026-q4')

    expect(
      cleanEpochNotes(['Estimates generated on: 11-24-2026 16:42', ''], 'see methodology', false, false)
    ).toBeNull()
    expect(
      cleanEpochNotes(
        ['Incomplete: fiscal Q ending 10/25/2026. Estimates generated on: 11-24-2026 16:42'],
        'https://docs.example.org/note',
        true,
        true
      )
    ).toContain('Unofficial estimated TDP used')
  })

  test('joins cross-CSV names, synthesizes Google 2022-Q4, nulls 0-sentinels, and replays offline with 0 diffs', async () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-epoch-cs-'))
    try {
      seedTmpRoot(tmp)
      const zipBytes = buildFixtureZip()
      const adapter = createEpochChipsalesAdapter({ zipUrl: EPOCH_CHIPSALES_ZIP_URL })

      const run1 = await runAdapter(adapter, {
        rootDir: tmp,
        nowFn: () => new Date('2026-12-26T06:30:00Z'),
        runId: 'run-epoch-cs-1',
        fetchFn: async () =>
          new Response(new Uint8Array(zipBytes), {
            status: 200,
            headers: { 'content-type': 'application/zip' }
          })
      })
      expect(run1.status).toBe('completed')
      if (run1.status !== 'completed') return
      expect(run1.staged.manifest.unresolvedAliasCount).toBe(0)

      const merged = mergeStagedRun(tmp, 'run-epoch-cs-1', { apply: true })
      expect(merged.ok).toBe(true)

      const parsed = (await Bun.file(join(tmp, 'data/macro/chip-supply.jsonl')).text())
        .trim()
        .split('\n')
        .map((line) => JSON.parse(line) as GlobalComputeSupply)

      // 10 cumulative rows + 1 synthesized Google 2022-Q4 TPU v4 row = 11 total
      expect(parsed.length).toBe(11)

      const tpuV4 = parsed.find((r) => r.vendor_org_id === 'alphabet' && r.chip_generation === 'TPU v4')
      expect(tpuV4?.period_quarter).toBe('2022-Q4')
      expect(tpuV4?.cumulative_units_est).toBe(66441)
      expect(tpuV4?.cumulative_h100_eq_millions).toBe(0.009232)
      expect(tpuV4?.cumulative_hardware_capex_usd_b).toBe(0.225169)

      const mi300q1 = parsed.find(
        (r) => r.vendor_org_id === 'amd' && r.chip_generation === 'Instinct MI300X' && r.period_quarter === '2024-Q1'
      )
      expect(mi300q1?.shipped_units_est).toBe(50000)
      expect(mi300q1?.cumulative_units_est).toBe(50000)
      expect(mi300q1?.implied_hardware_capex_usd_b).toBe(0.625)

      const mi300q2 = parsed.find(
        (r) => r.vendor_org_id === 'amd' && r.chip_generation === 'Instinct MI300X' && r.period_quarter === '2024-Q2'
      )
      expect(mi300q2?.shipped_units_est).toBe(0)
      expect(mi300q2?.implied_hardware_capex_usd_b).toBe(0)
      expect(mi300q2?.chip_cost_usd).toBe(12500)
      expect(mi300q2?.cumulative_hardware_capex_usd_b).toBe(0.625)
      expect(mi300q2?.quarterly_power_gw).toBe(0)

      const trnQ1 = parsed.find(
        (r) => r.vendor_org_id === 'amazon' && r.chip_generation === 'Trainium1' && r.period_quarter === '2024-Q1'
      )
      expect(trnQ1?.chip_tdp_watts).toBe(300)
      expect(trnQ1?.estimated_power_gw).toBe(0.033)
      expect(trnQ1?.chip_cost_usd).toBeNull()
      expect(trnQ1?.implied_hardware_capex_usd_b).toBeNull()
      expect(trnQ1?.cumulative_hardware_capex_usd_b).toBeNull()
      expect(trnQ1?.foundry_bottleneck_notes).toContain('Unofficial estimated TDP')

      const trnQ2 = parsed.find(
        (r) => r.vendor_org_id === 'amazon' && r.chip_generation === 'Trainium1' && r.period_quarter === '2024-Q2'
      )
      expect(trnQ2?.shipped_units_est).toBe(0)
      expect(trnQ2?.implied_hardware_capex_usd_b).toBeNull()
      expect(trnQ2?.cumulative_hardware_capex_usd_b).toBeNull()

      const siyuan = parsed.find((r) => r.vendor_org_id === 'cambricon' && r.chip_generation === 'Siyuan 590')
      expect(siyuan?.is_china_market).toBe(true)
      expect(siyuan?.cumulative_h100_eq_millions).toBe(0.000142)
      expect(siyuan?.estimated_power_gw).toBe(0.000109)
      expect(siyuan?.implied_hardware_capex_usd_b).toBeNull()

      const tpuV8i = parsed.find((r) => r.vendor_org_id === 'alphabet' && r.chip_generation === 'TPU v8i')
      expect(tpuV8i?.chip_tdp_watts).toBeNull()
      expect(tpuV8i?.quarterly_power_gw).toBeNull()
      expect(tpuV8i?.estimated_power_gw).toBeNull()
      expect(tpuV8i?.implied_hardware_capex_usd_b).toBe(0.1)

      const ascend = parsed.find((r) => r.vendor_org_id === 'huawei' && r.chip_generation === 'Ascend 950PR')
      expect(ascend?.is_china_market).toBe(true)
      expect(ascend?.chip_tdp_watts).toBeNull()
      expect(ascend?.estimated_power_gw).toBeNull()
      expect(ascend?.implied_hardware_capex_usd_b).toBeNull()

      const h100Q4 = parsed.find(
        (r) => r.vendor_org_id === 'nvidia' && r.chip_generation === 'H100/H200' && r.period_quarter === '2026-Q4'
      )
      expect(h100Q4?.chip_type_linked).toBe('H200')
      expect(h100Q4?.is_incomplete_quarter).toBe(true)
      expect(h100Q4?.cumulative_units_est).toBe(125000)
      expect(h100Q4?.cumulative_hardware_capex_usd_b).toBe(3.125)

      const rubin = parsed.find((r) => r.vendor_org_id === 'nvidia' && r.chip_generation === 'Rubin (R200)')
      expect(rubin?.is_incomplete_quarter).toBe(true)
      expect(rubin?.cumulative_h100_eq_millions).toBe(0.4862)

      // Replay offline on a subsequent date -> 0 added, 0 updated, 0 conflicts (append_only safe)
      const run2 = await runAdapter(adapter, {
        rootDir: tmp,
        mode: 'offline',
        dryRun: true,
        nowFn: () => new Date('2026-12-27T06:30:00Z'),
        runId: 'run-epoch-cs-2'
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
