import { once } from 'node:events'
import { Problem } from './problem.js'

const JSON_LIMIT = 1024 * 1024

/** Removes what PostgreSQL cannot store: zero characters and halves of an emoji. */
export const storable = (value) => value.replaceAll('\0', '').toWellFormed()
export const storableJson = (_key, value) => (typeof value === 'string' ? storable(value) : value)

export async function readJson(req) {
  if (!String(req.headers['content-type']).startsWith('application/json')) {
    throw new Problem(415, 'bad_request')
  }
  // Vercel may have read the body already. Reading it raises an error when it is not JSON.
  let ready
  try {
    ready = req.body
  } catch {
    throw new Problem(400, 'bad_request')
  }
  if (ready !== undefined) return JSON.parse(JSON.stringify(asObject(ready)), storableJson)
  // Refused before reading. Stopping half-way would cut the connection and lose this message.
  if (Number(req.headers['content-length']) > JSON_LIMIT) throw new Problem(413, 'text_long')
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > JSON_LIMIT) throw new Problem(413, 'text_long')
    chunks.push(chunk)
  }
  try {
    return asObject(JSON.parse(Buffer.concat(chunks).toString('utf8'), storableJson))
  } catch {
    throw new Problem(400, 'bad_request')
  }
}

function asObject(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Problem(400, 'bad_request')
  return value
}

export function readCookie(req, name) {
  for (const part of String(req.headers.cookie ?? '').split(';')) {
    const [key, ...value] = part.trim().split('=')
    if (key === name) return value.join('=')
  }
  return null
}

/** A form on another website must not be able to act as a signed-in user. */
export function requireSameOrigin(req) {
  let host
  try {
    host = new URL(req.headers.origin).host
  } catch {
    throw new Problem(403, 'wrong_origin')
  }
  if (host !== req.headers.host) throw new Problem(403, 'wrong_origin')
}

export function sendJson(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
  res.end(JSON.stringify(body))
}

/** Sends a stored file, whole or in part, so playback can resume where it stopped. */
export async function sendFile(req, res, { file, storage, download }) {
  const size = Number(file.bytes)
  const headers = {
    'Content-Type': file.mime,
    'Cache-Control': 'private, no-store',
    'Accept-Ranges': 'bytes',
    'Content-Security-Policy': "default-src 'none'; sandbox",
    'Content-Disposition': `${download ? 'attachment' : 'inline'}; filename*=UTF-8''${encodeURIComponent(file.original_name).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16)}`)}`,
  }
  let range
  const match = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? '')
  if (match && (match[1] || match[2])) {
    const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]))
    const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1
    if (start > end) {
      res.writeHead(416, { 'Content-Range': `bytes */${size}` })
      return res.end()
    }
    range = { start, end }
    headers['Content-Range'] = `bytes ${start}-${end}/${size}`
  }
  headers['Content-Length'] = range ? range.end - range.start + 1 : size
  const stream = storage.read(file.area, file.id, range)
  try {
    await once(stream, 'open')
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
    console.error('A stored file is missing:', file.area, file.id)
    throw new Problem(404, 'not_found')
  }
  stream.on('error', () => res.destroy())
  res.on('close', () => stream.destroy())
  res.writeHead(range ? 206 : 200, headers)
  if (req.method === 'HEAD' || res.destroyed) {
    stream.destroy()
    return res.end()
  }
  stream.pipe(res)
}

/** Input checks. Each returns the clean value or raises a Problem naming the field. */
export const need = {
  text(body, field, max, { optional = false } = {}) {
    const value = body[field]
    if (optional && (value === undefined || value === null || (typeof value === 'string' && !value.trim()))) return ''
    if (typeof value !== 'string' || !value.trim()) throw new Problem(400, 'field_missing', { field })
    if (value.length > max) throw new Problem(400, 'text_long', { field })
    return value.trim()
  },
  /** A whole number from 1 to `max`, or null when the field was left empty. */
  whole(body, field, max) {
    if (body[field] === undefined || body[field] === null || body[field] === '') return null
    const value = Number(body[field])
    if (!Number.isInteger(value) || value < 1 || value > max) throw new Problem(400, 'number_wrong', { field })
    return value
  },
  oneOf(body, field, allowed) {
    if (!allowed.includes(body[field])) throw new Problem(400, 'field_missing', { field })
    return body[field]
  },
  link(body, field) {
    const value = need.text(body, field, 500, { optional: true })
    if (!value) return null
    try {
      if (new URL(value).protocol === 'https:') return value
    } catch {
      // Falls through to the same message.
    }
    throw new Problem(400, 'link_https', { field })
  },
}
