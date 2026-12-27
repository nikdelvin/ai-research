import { describe, expect, test } from 'bun:test'
import { resolve } from 'node:path'
import {
  BLS_ECEC_T04_URL,
  computeBreakevenCapexUsd,
  computeCrf,
  computeReplacementSCurves,
  computeRobotFteTco,
  mapOccupationEcecMultiplier,
  parseBlsEcecTable4,
  REGIONAL_INSTITUTIONAL_MULTIPLIERS,
  TCO_MODEL_RING2B_SOURCES
} from '../src/adapters/robotics-tco.ts'
import { loadCanonicalTable } from '../src/staging.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const SAMPLE_ECEC_HTML = `
<table>
  <tr><th>Series</th><th>Total comp</th><th>Pct</th><th>Wages</th><th>Pct</th><th>Benefits</th><th>Pct</th></tr>
  <tr><th>Private industry workers</th><td>47.39</td><td>100.0</td><td>33.17</td><td>70.0</td><td>14.22</td><td>30.0</td></tr>
  <tr><th>Management, professional, and related occupations</th><td>79.78</td><td>100.0</td><td>54.70</td><td>68.6</td><td>25.08</td><td>31.4</td></tr>
  <tr><th>Office and administrative support occupations</th><td>36.95</td><td>100.0</td><td>25.36</td><td>68.6</td><td>11.59</td><td>31.4</td></tr>
  <tr><th>Service occupations</th><td>23.92</td><td>100.0</td><td>18.37</td><td>76.8</td><td>5.55</td><td>23.2</td></tr>
  <tr><th>Transportation and material moving occupations</th><td>36.62</td><td>100.0</td><td>25.16</td><td>68.7</td><td>11.46</td><td>31.3</td></tr>
  <tr><th>Construction industry</th><td>52.39</td><td>100.0</td><td>36.34</td><td>69.4</td><td>16.05</td><td>30.6</td></tr>
  <tr><th>Manufacturing industry</th><td>48.92</td><td>100.0</td><td>32.74</td><td>66.9</td><td>16.19</td><td>33.1</td></tr>
  <tr><th>Production occupations</th><td>39.51</td><td>100.0</td><td>25.84</td><td>65.4</td><td>13.67</td><td>34.6</td></tr>
  <tr><th>Retail trade industry</th><td>27.20</td><td>100.0</td><td>20.82</td><td>76.5</td><td>6.39</td><td>23.5</td></tr>
  <tr><th>Sales and related occupations</th><td>23.98</td><td>100.0</td><td>18.93</td><td>78.9</td><td>5.05</td><td>21.1</td></tr>
  <tr><th>Health care and social assistance industry</th><td>50.38</td><td>100.0</td><td>35.52</td><td>70.5</td><td>14.86</td><td>29.5</td></tr>
  <tr><th>Registered nurse occupations</th><td>80.55</td><td>100.0</td><td>53.26</td><td>66.1</td><td>27.29</td><td>33.9</td></tr>
  <tr><th>Service occupations</th><td>27.78</td><td>100.0</td><td>20.24</td><td>72.8</td><td>7.54</td><td>27.2</td></tr>
  <tr><th>Accommodation and food services industry</th><td>20.13</td><td>100.0</td><td>16.24</td><td>80.7</td><td>3.89</td><td>19.3</td></tr>
</table>
`

describe('robotics-tco adapter math, parser & isolation invariants', () => {
  test('parseBlsEcecTable4 extracts exact Total Comp / Wages multipliers and maps sectors', () => {
    const rows = parseBlsEcecTable4(SAMPLE_ECEC_HTML)
    expect(
      mapOccupationEcecMultiplier({ soc_or_isco_code: '51-2090', sector_group: 'automotive_assembly' }, rows).multiplier
    ).toBe(1.529)
    expect(
      mapOccupationEcecMultiplier({ soc_or_isco_code: '53-7062', sector_group: 'warehousing_logistics' }, rows)
        .multiplier
    ).toBe(1.4555)
    expect(
      mapOccupationEcecMultiplier({ soc_or_isco_code: '47-2061', sector_group: 'construction_trades' }, rows).multiplier
    ).toBe(1.4417)
    expect(
      mapOccupationEcecMultiplier({ soc_or_isco_code: '29-1141', sector_group: 'eldercare_support' }, rows).multiplier
    ).toBe(1.5124)
    expect(
      mapOccupationEcecMultiplier({ soc_or_isco_code: '31-1120', sector_group: 'eldercare_support' }, rows).multiplier
    ).toBe(1.3725)
    const ag = mapOccupationEcecMultiplier(
      { soc_or_isco_code: '45-2092', sector_group: 'agriculture_harvesting' },
      rows
    )
    expect(ag.multiplier).toBe(1.3021)
    expect(ag.caveat).toContain('Footnote 2')
    expect(
      mapOccupationEcecMultiplier({ soc_or_isco_code: '41-2031', sector_group: 'retail_stocking' }, rows).multiplier
    ).toBe(1.2668)
    expect(
      mapOccupationEcecMultiplier({ soc_or_isco_code: '35-3023', sector_group: 'food_prep_qsr' }, rows).multiplier
    ).toBe(1.2395)
    expect(
      mapOccupationEcecMultiplier({ soc_or_isco_code: '15-1252', sector_group: 'white_collar_reference' }, rows)
        .multiplier
    ).toBe(1.4585)
    expect(
      mapOccupationEcecMultiplier({ soc_or_isco_code: '43-4051', sector_group: 'white_collar_reference' }, rows)
        .multiplier
    ).toBe(1.457)
  })

  test('closed-form CRF breakeven CapEx* inverts computeRobotFteTco within $1 and returns null when OPEX exceeds wage', () => {
    expect(computeCrf(0, 4)).toBeCloseTo(0.25, 8)
    const targetWage = 68_270
    const capexStar = computeBreakevenCapexUsd({
      fullyLoadedAnnualWageUsd: targetWage,
      discountRate: 0.1,
      usefulLifeYears: 4,
      maintShareOfAsp: 0.18,
      thetaAsp: 0.8,
      softwareAnnualUsd: 4_800,
      energyMwhPerYear: 5.0,
      electricityUsdPerMwh: 50,
      supervisorLoadedWageUsd: 80_000,
      teleopRatioN: 8,
      sectorShifts: 2.0,
      maxRobotShifts: 2.0,
      uptimeFactor: 0.75,
      speedFactor: 0.8
    })
    expect(capexStar).not.toBeNull()
    if (capexStar !== null) {
      const check = computeRobotFteTco({
        aspUsd: capexStar * 0.8,
        integrationUsd: capexStar * 0.2,
        usefulLifeYears: 4,
        discountRate: 0.1,
        maintShareOfAsp: 0.18,
        softwareAnnualUsd: 4_800,
        energyMwhPerYear: 5.0,
        electricityUsdPerMwh: 50,
        supervisorLoadedWageUsd: 80_000,
        teleopRatioN: 8,
        sectorShifts: 2.0,
        maxRobotShifts: 2.0,
        uptimeFactor: 0.75,
        speedFactor: 0.8
      })
      expect(Math.abs(check.tcoPerFteAnnualUsd - targetWage)).toBeLessThan(1.0)
    }

    const infeasible = computeBreakevenCapexUsd({
      fullyLoadedAnnualWageUsd: 12_000,
      discountRate: 0.1,
      usefulLifeYears: 4,
      maintShareOfAsp: 0.18,
      thetaAsp: 0.8,
      softwareAnnualUsd: 4_800,
      energyMwhPerYear: 5.0,
      electricityUsdPerMwh: 50,
      supervisorLoadedWageUsd: 80_000,
      teleopRatioN: 8,
      sectorShifts: 1.0,
      maxRobotShifts: 2.0,
      uptimeFactor: 0.75,
      speedFactor: 0.8
    })
    expect(infeasible).toBeNull()
  })

  test('4-factor S-curves enforce 9-cell monotonicity, white-collar quarantine, and regional institutional ordering', () => {
    const wh = computeReplacementSCurves({
      socCode: '53-7062',
      sectorGroup: 'warehousing_logistics',
      fullyLoadedAnnualWageUsd: 62_000,
      physicalRepetitiveExposure: 0.55,
      moravecBarrier: 3,
      onetIndoorsControlled: 4.1,
      onetPhysicalProximity: 3.1
    })
    expect(wh.r2030.low).toBeLessThanOrEqual(wh.r2030.mid)
    expect(wh.r2030.mid).toBeLessThanOrEqual(wh.r2030.high)
    expect(wh.r2035.low).toBeLessThanOrEqual(wh.r2035.mid)
    expect(wh.r2035.mid).toBeLessThanOrEqual(wh.r2035.high)
    expect(wh.r2040.low).toBeLessThanOrEqual(wh.r2040.mid)
    expect(wh.r2040.mid).toBeLessThanOrEqual(wh.r2040.high)
    expect(wh.r2030.low).toBeLessThanOrEqual(wh.r2035.low)
    expect(wh.r2035.low).toBeLessThanOrEqual(wh.r2040.low)
    expect(wh.r2030.mid).toBeLessThanOrEqual(wh.r2035.mid)
    expect(wh.r2035.mid).toBeLessThanOrEqual(wh.r2040.mid)
    expect(wh.r2030.high).toBeLessThanOrEqual(wh.r2035.high)
    expect(wh.r2035.high).toBeLessThanOrEqual(wh.r2040.high)

    const wc = computeReplacementSCurves({
      socCode: '15-1252',
      sectorGroup: 'white_collar_reference',
      fullyLoadedAnnualWageUsd: 190_000,
      physicalRepetitiveExposure: 0.05,
      moravecBarrier: 1,
      onetIndoorsControlled: 4.9,
      onetPhysicalProximity: 2.0
    })
    expect(wc.r2030.mid).toBeLessThanOrEqual(2.0)
    expect(wc.r2040.high).toBeLessThanOrEqual(5.0)

    const base = {
      socCode: '51-2090',
      sectorGroup: 'automotive_assembly' as const,
      fullyLoadedAnnualWageUsd: 70_000,
      physicalRepetitiveExposure: 0.5,
      moravecBarrier: 3,
      onetIndoorsControlled: 3.85,
      onetPhysicalProximity: 3.2
    }
    const eu = computeReplacementSCurves({ ...base, institutionalMultiplier: REGIONAL_INSTITUTIONAL_MULTIPLIERS.EU_DE })
    const us = computeReplacementSCurves({ ...base, institutionalMultiplier: REGIONAL_INSTITUTIONAL_MULTIPLIERS.US })
    const jp = computeReplacementSCurves({ ...base, institutionalMultiplier: REGIONAL_INSTITUTIONAL_MULTIPLIERS.JP_KR })
    expect(eu.r2035.mid).toBeLessThan(us.r2035.mid)
    expect(us.r2035.mid).toBeLessThan(jp.r2035.mid)
  })

  test('TCO_MODEL_RING2B_SOURCES stays isolated from Phase 3/4 sources, excludes primary src-onet-31-1-db, and URL has zero collisions', () => {
    expect(TCO_MODEL_RING2B_SOURCES.includes('src-onet-31-1-db')).toBe(false)
    expect(new Set(TCO_MODEL_RING2B_SOURCES).size).toBe(TCO_MODEL_RING2B_SOURCES.length)
    for (const sid of TCO_MODEL_RING2B_SOURCES) {
      expect(sid.startsWith('src-p4')).toBe(false)
      expect(sid.startsWith('src-cyber-')).toBe(false)
      expect(sid.startsWith('src-agentic-')).toBe(false)
      expect(sid.startsWith('src-weight-')).toBe(false)
      expect(sid.startsWith('src-cbrn-')).toBe(false)
      expect(sid.startsWith('src-align-')).toBe(false)
      expect(sid.startsWith('src-idmil-')).toBe(false)
      expect(sid.startsWith('src-fcst-')).toBe(false)
    }
    const existing = loadCanonicalTable(REPO_ROOT, 'sources')
    const urlCollisions = existing.filter(
      (r) => r.source_id !== 'src-p507-bls-ecec-2026-q3' && String(r.canonical_url ?? '') === BLS_ECEC_T04_URL
    )
    expect(urlCollisions.length).toBe(0)
  })
})
