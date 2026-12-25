import { deflateRawSync, inflateRawSync } from 'node:zlib'

const EOCD_SIG = 0x06054b50
const CENTRAL_DIR_SIG = 0x02014b50
const LOCAL_HEADER_SIG = 0x04034b50

/**
 * Zero-dependency pure-TypeScript ZIP archive reader parsing central directory entries.
 * Supports Stored (method 0) and Deflate (method 8) payloads across macOS, Linux, and Windows.
 */
export const extractZipEntries = (bytes: Uint8Array): Map<string, Uint8Array> => {
  if (bytes.byteLength < 22) {
    throw new Error('Invalid ZIP buffer: shorter than minimum EOCD record (22 bytes)')
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)

  let eocdOffset = -1
  const minOffset = Math.max(0, bytes.byteLength - 65557)
  for (let i = bytes.byteLength - 22; i >= minOffset; i -= 1) {
    if (view.getUint32(i, true) === EOCD_SIG) {
      eocdOffset = i
      break
    }
  }
  if (eocdOffset === -1) {
    throw new Error('Invalid ZIP buffer: End of Central Directory signature not found')
  }

  const totalEntries = view.getUint16(eocdOffset + 10, true)
  const centralDirOffset = view.getUint32(eocdOffset + 16, true)

  const entries = new Map<string, Uint8Array>()
  let cursor = centralDirOffset

  for (let i = 0; i < totalEntries; i += 1) {
    if (cursor + 46 > bytes.byteLength || view.getUint32(cursor, true) !== CENTRAL_DIR_SIG) {
      throw new Error(`Invalid ZIP central directory entry at offset ${cursor}`)
    }

    const method = view.getUint16(cursor + 10, true)
    const compressedSize = view.getUint32(cursor + 20, true)
    const nameLen = view.getUint16(cursor + 28, true)
    const extraLen = view.getUint16(cursor + 30, true)
    const commentLen = view.getUint16(cursor + 32, true)
    const localHeaderOffset = view.getUint32(cursor + 42, true)

    const nameStart = cursor + 46
    const fileName = Buffer.from(bytes.subarray(nameStart, nameStart + nameLen)).toString('utf-8')
    cursor = nameStart + nameLen + extraLen + commentLen

    if (fileName.endsWith('/')) continue

    if (localHeaderOffset + 30 > bytes.byteLength || view.getUint32(localHeaderOffset, true) !== LOCAL_HEADER_SIG) {
      throw new Error(`Invalid ZIP local file header for "${fileName}" at offset ${localHeaderOffset}`)
    }

    const localNameLen = view.getUint16(localHeaderOffset + 26, true)
    const localExtraLen = view.getUint16(localHeaderOffset + 28, true)
    const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen
    const dataEnd = dataStart + compressedSize
    if (dataEnd > bytes.byteLength) {
      throw new Error(`Truncated ZIP entry "${fileName}"`)
    }

    const compressed = bytes.subarray(dataStart, dataEnd)
    if (method === 0) {
      entries.set(fileName, new Uint8Array(compressed))
    } else if (method === 8) {
      entries.set(fileName, new Uint8Array(inflateRawSync(compressed)))
    } else {
      throw new Error(`Unsupported ZIP compression method ${method} for "${fileName}"`)
    }
  }

  return entries
}

const crc32Table = (() => {
  const table = new Uint32Array(256)
  for (let i = 0; i < 256; i += 1) {
    let c = i
    for (let j = 0; j < 8; j += 1) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    }
    table[i] = c >>> 0
  }
  return table
})()

const crc32 = (data: Uint8Array): number => {
  let c = 0xffffffff
  for (let i = 0; i < data.length; i += 1) {
    const byte = data[i] ?? 0
    c = (crc32Table[(c ^ byte) & 0xff] ?? 0) ^ (c >>> 8)
  }
  return (c ^ 0xffffffff) >>> 0
}

/**
 * Minimal pure-TS Deflate ZIP writer for deterministic in-memory unit tests.
 */
export const createZipBuffer = (files: Readonly<Record<string, string | Uint8Array>>): Uint8Array => {
  const localParts: Uint8Array[] = []
  const centralParts: Uint8Array[] = []
  let offset = 0
  let count = 0

  for (const [name, content] of Object.entries(files)) {
    const nameBytes = Buffer.from(name, 'utf-8')
    const rawBytes = typeof content === 'string' ? new Uint8Array(Buffer.from(content, 'utf-8')) : content
    const deflated = new Uint8Array(deflateRawSync(rawBytes))
    const checksum = crc32(rawBytes)

    const localHeader = new Uint8Array(30 + nameBytes.length)
    const lv = new DataView(localHeader.buffer)
    lv.setUint32(0, LOCAL_HEADER_SIG, true)
    lv.setUint16(4, 20, true)
    lv.setUint16(8, 8, true)
    lv.setUint32(14, checksum, true)
    lv.setUint32(18, deflated.byteLength, true)
    lv.setUint32(22, rawBytes.byteLength, true)
    lv.setUint16(26, nameBytes.length, true)
    localHeader.set(nameBytes, 30)

    localParts.push(localHeader, deflated)

    const centralHeader = new Uint8Array(46 + nameBytes.length)
    const cv = new DataView(centralHeader.buffer)
    cv.setUint32(0, CENTRAL_DIR_SIG, true)
    cv.setUint16(4, 20, true)
    cv.setUint16(6, 20, true)
    cv.setUint16(10, 8, true)
    cv.setUint32(16, checksum, true)
    cv.setUint32(20, deflated.byteLength, true)
    cv.setUint32(24, rawBytes.byteLength, true)
    cv.setUint16(28, nameBytes.length, true)
    cv.setUint32(42, offset, true)
    centralHeader.set(nameBytes, 46)

    centralParts.push(centralHeader)
    offset += localHeader.byteLength + deflated.byteLength
    count += 1
  }

  const centralSize = centralParts.reduce((acc, p) => acc + p.byteLength, 0)
  const eocd = new Uint8Array(22)
  const ev = new DataView(eocd.buffer)
  ev.setUint32(0, EOCD_SIG, true)
  ev.setUint16(8, count, true)
  ev.setUint16(10, count, true)
  ev.setUint32(12, centralSize, true)
  ev.setUint32(16, offset, true)

  const totalSize = offset + centralSize + eocd.byteLength
  const out = new Uint8Array(totalSize)
  let ptr = 0
  for (const part of [...localParts, ...centralParts, eocd]) {
    out.set(part, ptr)
    ptr += part.byteLength
  }
  return out
}
