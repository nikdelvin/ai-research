import { describe, expect, test } from 'bun:test'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { PolicySocialEventSchema, PrimarySourceSchema } from '@ai-research/schema'
import {
  BANNED_P1007_WRONG_DOIS,
  buildSoftwareOwnershipRevocationAdapter,
  EXCLUDED_CANONICAL_P1007_URLS,
  parseCellarXhtmlProof,
  parseEciRegisterJson,
  parseEcPresscornerDocument,
  parseFederalRegisterDocJson,
  parsePdfHeaderProof,
  parseUkPetitionJson,
  parseZenodoRecordJson,
  runAdapter,
  SOFTWARE_OWNERSHIP_POLICY_EVENTS,
  SOFTWARE_OWNERSHIP_REVOCATION_SOURCES
} from '../src/index.ts'

const REPO_ROOT = join(import.meta.dir, '../../..')

describe('P10.07 software-ownership-revocation adapter invariants & offline replay', () => {
  test('declares 79 unique non-bare-root src-p1007-* specs with valid enums, zero banned DOIs, zero P10.05/EUR-Lex/companyfacts collisions', () => {
    expect(SOFTWARE_OWNERSHIP_REVOCATION_SOURCES.length).toBe(79)
    const ids = new Set(SOFTWARE_OWNERSHIP_REVOCATION_SOURCES.map((s) => s.source_id))
    const urls = new Set(SOFTWARE_OWNERSHIP_REVOCATION_SOURCES.map((s) => s.url))
    const slugs = new Set(SOFTWARE_OWNERSHIP_REVOCATION_SOURCES.map((s) => s.slug))
    expect(ids.size).toBe(79)
    expect(urls.size).toBe(79)
    expect(slugs.size).toBe(79)

    const oa = SOFTWARE_OWNERSHIP_REVOCATION_SOURCES.filter((s) => s.group === 'openalex')
    expect(oa.length).toBe(30)

    const bannedDois = new Set(BANNED_P1007_WRONG_DOIS.map((d) => d.toLowerCase()))
    expect(bannedDois.size).toBe(2)
    const excludedUrls = new Set(EXCLUDED_CANONICAL_P1007_URLS)
    expect(excludedUrls.size).toBe(8)

    for (const spec of SOFTWARE_OWNERSHIP_REVOCATION_SOURCES) {
      expect(spec.source_id.startsWith('src-p1007-')).toBe(true)
      expect(spec.slug.startsWith('p1007-')).toBe(true)
      expect(new URL(spec.url).pathname).not.toBe('/')
      expect(spec.url.includes('eur-lex.europa.eu')).toBe(false)
      expect(spec.url.includes('data.sec.gov/api/xbrl/companyfacts/')).toBe(false)
      expect(excludedUrls.has(spec.url)).toBe(false)
      if (spec.expectedDoi) {
        expect(bannedDois.has(spec.expectedDoi.toLowerCase())).toBe(false)
      }
      expect(
        PrimarySourceSchema.safeParse({
          source_id: spec.source_id,
          source_kind: spec.source_kind,
          title: spec.title,
          authors_or_org: spec.authors_or_org,
          published_at: spec.fallbackPublishedAt,
          captured_at: '2026-12-30T12:00:00Z',
          canonical_url: spec.url,
          wayback_url: null,
          license_spdx: spec.license_spdx,
          storage_mode: 'metadata_only',
          content_sha256: 'a'.repeat(64),
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        }).success
      ).toBe(true)
    }

    const srcLines = readFileSync(join(REPO_ROOT, 'data/observations/sources.jsonl'), 'utf-8')
      .split('\n')
      .filter((l) => l.trim().length > 0)
      .map((l) => JSON.parse(l) as { source_id: string; canonical_url: string })
    const nonP1007Urls = new Set(
      srcLines.filter((r) => !r.source_id.startsWith('src-p1007-')).map((r) => r.canonical_url)
    )
    for (const spec of SOFTWARE_OWNERSHIP_REVOCATION_SOURCES) {
      expect(nonP1007Urls.has(spec.url)).toBe(false)
    }
  })

  test('declares 31 balanced valid digital_ownership_consumer_law policy_social_events with strict src-p1007-* isolation', () => {
    expect(SOFTWARE_OWNERSHIP_POLICY_EVENTS.length).toBe(31)
    const p1007Ids = new Set(SOFTWARE_OWNERSHIP_REVOCATION_SOURCES.map((s) => s.source_id))
    const seenIds = new Set<string>()
    const seenTuples = new Set<string>()
    let eulaCount = 0
    let statutoryCount = 0

    for (const ev of SOFTWARE_OWNERSHIP_POLICY_EVENTS) {
      expect(PolicySocialEventSchema.safeParse(ev).success).toBe(true)
      expect(seenIds.has(ev.event_id)).toBe(false)
      seenIds.add(ev.event_id)
      expect(ev.category).toBe('digital_ownership_consumer_law')
      expect(ev.content_modality).toBe('infrastructure_non_ip')
      expect(ev.bilateral_theater).toBeNull()
      expect(ev.hazard_class).toBeNull()
      expect(ev.docket_or_statute_id).not.toBeNull()
      expect(ev.legal_posture).not.toBeNull()
      expect(ev.evidence_tier).not.toBeNull()
      expect(ev.source_id.startsWith('src-p1007-')).toBe(true)
      expect(p1007Ids.has(ev.source_id)).toBe(true)
      const tuple = `${ev.date}|${(ev.docket_or_statute_id ?? '').toLowerCase()}|${ev.legal_posture ?? '*'}`
      expect(seenTuples.has(tuple)).toBe(false)
      seenTuples.add(tuple)
      if (ev.friction_domain === 'digital_ownership_eula_revocation') eulaCount += 1
      else if (ev.friction_domain === 'digital_ownership_statutory_law') statutoryCount += 1
    }
    expect(eulaCount).toBe(13)
    expect(statutoryCount).toBe(18)
  })

  test('pure parsers validate CELLAR XHTML, ECI Register, EC Presscorner, UK Petition, Federal Register, Zenodo & PDF payloads', () => {
    const validXhtml = `<?xml version="1.0"?><html><head><title>Directive 2019/770</title></head><body>${'x'.repeat(5100)}</body></html>`
    expect(parseCellarXhtmlProof(validXhtml).bytes).toBeGreaterThan(5000)
    expect(() => parseCellarXhtmlProof('<html><title>Short</title></html>')).toThrow()
    expect(() =>
      parseCellarXhtmlProof(`<html><title>Access Denied</title><body>${'x'.repeat(5200)}</body></html>`)
    ).toThrow()

    const skgGuard = {
      requiredSubstrings: ['Stop Destroying Videogames', '2024/1824'],
      forbiddenSubstrings: ['Committee of the Regions']
    }
    const validSkg = `<?xml version="1.0"?><html><head><title>L_202401824EN</title></head><body>Commission Implementing Decision (EU) 2024/1824 Stop Destroying Videogames ${'x'.repeat(5100)}</body></html>`
    expect(parseCellarXhtmlProof(validSkg, 5_000, skgGuard).bytes).toBeGreaterThan(5000)
    expect(() =>
      parseCellarXhtmlProof(
        `<?xml version="1.0"?><html><head><title>L_202401792EN</title></head><body>Council Decision (EU) 2024/1792 Committee of the Regions ${'x'.repeat(5100)}</body></html>`,
        5_000,
        skgGuard
      )
    ).toThrow(/missing required content marker/)
    expect(() =>
      parseCellarXhtmlProof(
        `<?xml version="1.0"?><html><head><title>bad</title></head><body>2024/1824 Stop Destroying Videogames Committee of the Regions ${'x'.repeat(5100)}</body></html>`,
        5_000,
        skgGuard
      )
    ).toThrow(/forbidden wrong-act marker/)

    const skgSpec = SOFTWARE_OWNERSHIP_REVOCATION_SOURCES.find(
      (s) => s.source_id === 'src-p1007-eu-skg-decision-2024-1824'
    )
    expect(skgSpec?.url).toBe('https://publications.europa.eu/resource/celex/32024D1824')
    expect(
      SOFTWARE_OWNERSHIP_REVOCATION_SOURCES.some((s) => s.source_id.includes('1792') || s.url.includes('32024D1792'))
    ).toBe(false)

    expect(
      parseEciRegisterJson(
        JSON.stringify({
          comRegNum: 'ECI(2024)000007',
          status: 'ANSWERED',
          submission: { totalSignatures: 1_294_188 }
        })
      ).totalSignatures
    ).toBe(1_294_188)
    expect(() =>
      parseEciRegisterJson(
        JSON.stringify({ comRegNum: 'ECI(2024)000007', status: 'OPEN', submission: { totalSignatures: 1_294_188 } })
      )
    ).toThrow()

    const pressJson = JSON.stringify({ reference: 'IP/26/1369', pad: 'y'.repeat(600) })
    expect(parseEcPresscornerDocument(pressJson, 'IP/26/1369').reference).toBe('IP/26/1369')
    expect(() => parseEcPresscornerDocument(pressJson, 'IP/23/3777')).toThrow()

    expect(
      parseUkPetitionJson(
        JSON.stringify({ data: { id: 702074, attributes: { signature_count: 189886, action: 'Stop killing games' } } })
      ).signatureCount
    ).toBe(189886)
    expect(() =>
      parseUkPetitionJson(
        JSON.stringify({ data: { id: 702074, attributes: { signature_count: 1000, action: 'Too low' } } })
      )
    ).toThrow()

    expect(
      parseFederalRegisterDocJson(JSON.stringify({ document_number: '2024-24563', title: 'Exemption to Prohibition' }))
        .documentNumber
    ).toBe('2024-24563')
    expect(() => parseFederalRegisterDocJson(JSON.stringify({ document_number: '' }))).toThrow()

    expect(parseZenodoRecordJson(JSON.stringify({ id: 8161056, doi: '10.5281/zenodo.8161056' })).id).toBe(8161056)
    expect(() => parseZenodoRecordJson(JSON.stringify({ id: 8161708, doi: '10.5281/zenodo.8161708' }))).toThrow()

    const fakePdf = new Uint8Array(50_100)
    fakePdf.set([0x25, 0x50, 0x44, 0x46, 0x2d])
    expect(parsePdfHeaderProof(fakePdf, 50_000).bytes).toBe(50_100)
    expect(() => parsePdfHeaderProof(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d]), 50_000)).toThrow()
    expect(() => parsePdfHeaderProof(new Uint8Array(50_100), 50_000)).toThrow()
  })

  test('offline replay against canonical cache yields 0 diffs and 0 conflicts once synced', async () => {
    if (!existsSync(join(REPO_ROOT, '.cache', 'raw'))) return
    const srcLines = readFileSync(join(REPO_ROOT, 'data/observations/sources.jsonl'), 'utf-8')
      .split('\n')
      .filter((l) => l.includes('"src-p1007-'))
    if (srcLines.length === 0) return

    const tmpStage = mkdtempSync(join(tmpdir(), 'ai-research-p1007-replay-'))
    try {
      const result = await runAdapter(buildSoftwareOwnershipRevocationAdapter(), {
        rootDir: REPO_ROOT,
        mode: 'offline',
        dryRun: true,
        stagingBaseDir: tmpStage
      })
      expect(result.status).toBe('completed')
      if (result.status !== 'completed') return
      const s = result.staged.manifest.tables.find((x) => x.table === 'sources')
      const p = result.staged.manifest.tables.find((x) => x.table === 'policy_social_events')
      expect(s?.added).toBe(0)
      expect(s?.updated).toBe(0)
      expect(s?.conflicts).toBe(0)
      expect(s?.schemaErrors).toBe(0)
      expect(s?.unchanged).toBe(79)
      expect(p?.added).toBe(0)
      expect(p?.updated).toBe(0)
      expect(p?.conflicts).toBe(0)
      expect(p?.schemaErrors).toBe(0)
      expect(p?.unchanged).toBe(31)
    } finally {
      rmSync(tmpStage, { recursive: true, force: true })
    }
  }, 30_000)

  test('Phase 10 W1: retires all 4/4 other-* placeholders, links named courts/legislatures/agencies on 11 statutory rows, and references all 10 Wave 1 orgs', () => {
    const byId = new Map(SOFTWARE_OWNERSHIP_POLICY_EVENTS.map((ev) => [ev.event_id, ev]))
    for (const ev of SOFTWARE_OWNERSHIP_POLICY_EVENTS) {
      for (const oid of ev.linked_org_ids) {
        expect(oid.startsWith('other-')).toBe(false)
      }
    }

    const expectedLinkedOrgs: Record<string, readonly string[]> = {
      'pse-p1007-uk-cra-2015': ['uk-parliament'],
      'pse-p1007-uk-dmcc-act-2024': ['uk-parliament'],
      'pse-p1007-uk-petition-702074-debate-2025': ['uk-parliament'],
      'pse-p1007-us-capitol-v-redigi-2018': ['us-courts-ca2'],
      'pse-p1007-us-vernor-v-autodesk-2010': ['autodesk', 'us-courts-ca9'],
      'pse-p1007-eu-cjeu-usedsoft-2012': ['oracle', 'cjeu'],
      'pse-p1007-us-dmca-1201-2015': ['us-congress', 'us-copyright-office'],
      'pse-p1007-au-accc-v-valve-2016': ['valve', 'accc'],
      'pse-p1007-eu-cjeu-tomkabinet-2019': ['european-commission', 'cjeu'],
      'pse-p1007-fr-cass-valve-2024': ['valve', 'french-cour-de-cassation'],
      'pse-p1007-us-dmca-1201-2024': ['us-congress', 'us-copyright-office']
    }
    for (const [evId, expected] of Object.entries(expectedLinkedOrgs)) {
      const ev = byId.get(evId)
      expect(ev).toBeDefined()
      expect(ev?.linked_org_ids).toEqual([...expected])
    }

    const orgRows = Bun.YAML.parse(readFileSync(join(REPO_ROOT, 'data/registries/orgs.yaml'), 'utf-8')) as {
      id: string
    }[]
    const orgIds = new Set(orgRows.map((r) => r.id))
    const referencedOrgs = new Set<string>()
    for (const ev of SOFTWARE_OWNERSHIP_POLICY_EVENTS) {
      for (const oid of ev.linked_org_ids) referencedOrgs.add(oid)
    }
    const milestones = readFileSync(join(REPO_ROOT, 'data/observations/milestones.jsonl'), 'utf-8')
      .split(/\r?\n/)
      .filter((l) => l.trim().length > 0)
      .map((l) => JSON.parse(l) as { source_id?: string; linked_entity_ids?: string[] })
    for (const m of milestones) {
      if (typeof m.source_id === 'string' && m.source_id.startsWith('src-p10')) {
        for (const eid of m.linked_entity_ids ?? []) referencedOrgs.add(eid)
      }
    }

    const wave1Orgs = [
      'uk-parliament',
      'us-courts-ca2',
      'us-courts-ca9',
      'us-copyright-office',
      'cjeu',
      'accc',
      'french-cour-de-cassation',
      'uk-cma',
      'internet-archive',
      'software-heritage'
    ]
    for (const oid of wave1Orgs) {
      expect(orgIds.has(oid)).toBe(true)
      expect(referencedOrgs.has(oid)).toBe(true)
    }
  })
})
