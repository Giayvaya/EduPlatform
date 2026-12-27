import { createHash, randomUUID } from 'node:crypto'
import { createReadStream, createWriteStream } from 'node:fs'
import { copyFile, mkdir, open, rm } from 'node:fs/promises'
import path from 'node:path'
import { Transform } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { Problem } from './problem.js'

const AREAS = ['raw-video', 'published-video', 'materials']
const ID = /^[0-9a-f-]{36}$/

/** Recognises a file by its first bytes, because a name or header can say anything. */
function sniff(head) {
  if (head.subarray(4, 8).toString('latin1') === 'ftyp') return 'video/mp4'
  if (head.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]))) return 'video/webm'
  if (head.subarray(0, 5).toString('latin1') === '%PDF-') return 'application/pdf'
  return null
}

/**
 * Files on this computer's disk, one folder per area. To use a video host
 * instead, write another object with the same four functions.
 */
export function openDiskStorage(root) {
  const locate = (area, id) => {
    if (!AREAS.includes(area) || !ID.test(id)) throw new Error('Bad storage key')
    return path.join(root, area, id)
  }

  return {
    /** Streams `source` to disk. Returns { id, mime, bytes, sha256 }. */
    async save(area, source, { types, maxBytes }) {
      const id = randomUUID()
      const target = locate(area, id)
      await mkdir(path.dirname(target), { recursive: true })
      const hash = createHash('sha256')
      let bytes = 0
      const meter = new Transform({
        transform(chunk, _encoding, done) {
          bytes += chunk.length
          if (bytes > maxBytes) return done(new Problem(413, 'file_large'))
          hash.update(chunk)
          done(null, chunk)
        },
      })
      try {
        await pipeline(source, meter, createWriteStream(target, { flags: 'wx' }))
        const mime = await sniffFile(target)
        if (!bytes || !types.includes(mime)) throw new Problem(415, 'file_type')
        return { id, mime, bytes, sha256: hash.digest('hex') }
      } catch (error) {
        await rm(target, { force: true })
        throw error
      }
    },
    async copy(fromArea, id, toArea) {
      const copyId = randomUUID()
      const target = locate(toArea, copyId)
      await mkdir(path.dirname(target), { recursive: true })
      try {
        await copyFile(locate(fromArea, id), target)
        return copyId
      } catch (error) {
        await rm(target, { force: true })
        throw error
      }
    },
    read: (area, id, range) => createReadStream(locate(area, id), range),
    remove: (area, id) => rm(locate(area, id), { force: true }),
  }
}

async function sniffFile(target) {
  const file = await open(target)
  try {
    const { buffer, bytesRead } = await file.read(Buffer.alloc(16), 0, 16, 0)
    return sniff(buffer.subarray(0, bytesRead))
  } finally {
    await file.close()
  }
}
