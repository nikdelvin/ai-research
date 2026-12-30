import { describe, expect, test } from 'bun:test'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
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
})
