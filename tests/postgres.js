import { createServer } from 'node:net'
import { PGlite } from '@electric-sql/pglite'

const ASKS_TLS = 80877103 // "May we speak TLS?" The answer here is no.
const TERMINATE = 'X'.charCodeAt(0)

function message(type, body) {
  const head = Buffer.alloc(5)
  head.write(type)
  head.writeInt32BE(body.length + 4, 1)
  return Buffer.concat([head, body])
}
const WELCOME = Buffer.concat([
  message('R', Buffer.alloc(4)), // no password needed
  message('S', Buffer.from('client_encoding\0UTF8\0')),
  message('Z', Buffer.from('I')),
])
/** The answer ends with "ready", and no transaction is open. */
const isIdle = (answer) => answer.at(-6) === 'Z'.charCodeAt(0) && answer.at(-1) === 'I'.charCodeAt(0)

/**
 * PGlite behind a real PostgreSQL connection, so the `pg` driver that the public site uses can be
 * tested without a database server. Returns { url, cut(), close() }. `cut` drops every connection.
 */
export async function startPostgres() {
  const lite = await PGlite.create()
  const sockets = new Set()

  // PGlite has one session, so a connection keeps it until its transaction is over.
  let owner = null
  const waiting = []
  const take = (socket) => {
    if (owner === socket) return
    if (owner) return new Promise((done) => waiting.push({ socket, done }))
    owner = socket
  }
  const give = () => {
    const next = waiting.shift()
    owner = next?.socket ?? null
    next?.done()
  }

  const server = createServer((socket) => {
    sockets.add(socket)
    let data = Buffer.alloc(0)
    let welcomed = false
    let work = Promise.resolve()

    const run = async (request) => {
      if (request[0] === TERMINATE) return socket.end()
      await take(socket)
      const answer = Buffer.from(await lite.execProtocolRaw(request))
      if (!socket.destroyed) socket.write(answer)
      if (isIdle(answer)) give()
    }
    /** Cuts one whole message from the front of what has arrived, or returns null. */
    const next = () => {
      const start = welcomed ? 1 : 0 // Only the first messages have no letter in front.
      if (data.length < start + 4) return null
      const size = data.readInt32BE(start) + start
      if (data.length < size) return null
      const one = data.subarray(0, size)
      data = data.subarray(size)
      return one
    }

    socket.on('data', (chunk) => {
      data = Buffer.concat([data, chunk])
      for (let one = next(); one; one = next()) {
        const request = one
        if (welcomed) work = work.then(() => run(request)).catch((error) => socket.destroy(error))
        else if (request.readInt32BE(4) === ASKS_TLS) socket.write('N')
        else {
          welcomed = true
          socket.write(WELCOME)
        }
      }
    })
    socket.on('error', () => {})
    socket.on('close', () => {
      sockets.delete(socket)
      // Like PostgreSQL: what a lost connection had not finished is undone.
      work = work.then(async () => {
        if (owner !== socket) return
        await lite.exec('ROLLBACK')
        give()
      })
    })
  })
  await new Promise((done) => server.listen(0, '127.0.0.1', done))

  const cut = () => sockets.forEach((socket) => socket.destroy())
  return {
    url: `postgres://test@127.0.0.1:${server.address().port}/postgres`,
    cut,
    async close() {
      cut()
      await new Promise((done) => server.close(done))
      await lite.close()
    },
  }
}
