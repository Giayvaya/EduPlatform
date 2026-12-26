import { mkdir, readFile, readdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const FOLDER = new URL('./migrations/', import.meta.url)

/**
 * Opens the database. With `url` it is a PostgreSQL server; without it, PGlite,
 * which is PostgreSQL inside this process. `folder` keeps PGlite's data on disk.
 *
 * Returns { query(sql, params) → rows, tx(work) → result, close() }.
 */
export async function openDatabase({ url, folder } = {}) {
  const db = url ? await openServer(url) : await openLocal(folder)
  await migrate(db)
  return db
}

async function openServer(url) {
  const { default: pg } = await import('pg')
  const pool = new pg.Pool({ connectionString: url, max: 5 })
  // A database that sleeps or restarts closes waiting connections. The pool opens new ones, but only
  // if someone listens: without this line Node stops the whole server.
  const onLost = (error) => console.error('A database connection was closed:', error.message)
  pool.on('error', onLost)
  const rows = (client) => async (sql, params) => (await client.query(sql, params)).rows
  return {
    query: rows(pool),
    async tx(work) {
      const client = await pool.connect()
      // The pool does not listen for a connection that is in use.
      client.on('error', onLost)
      let broken
      try {
        await client.query('BEGIN')
        const result = await work({ query: rows(client), exec: (sql) => client.query(sql) })
        await client.query('COMMIT')
        return result
      } catch (error) {
        // When the connection is lost this fails too. The first error says what happened.
        await client.query('ROLLBACK').catch((problem) => (broken = problem))
        throw error
      } finally {
        // A broken connection is thrown away instead of being used again.
        client.off('error', onLost)
        client.release(broken)
      }
    },
    close: () => pool.end(),
  }
}

async function openLocal(folder) {
  const { PGlite } = await import('@electric-sql/pglite')
  // PGlite makes only the last folder of the path itself.
  if (folder) await mkdir(folder, { recursive: true })
  const lite = await PGlite.create(folder)
  const rows = (client) => async (sql, params) => (await client.query(sql, params)).rows
  return {
    query: rows(lite),
    tx: (work) =>
      lite.transaction((client) =>
        work({ query: rows(client), exec: (sql) => client.exec(sql) }),
      ),
    close: () => lite.close(),
  }
}

/** Runs each SQL file once, in name order. Safe to call on every start. */
export async function migrate(db) {
  const files = (await readdir(fileURLToPath(FOLDER))).filter((name) => name.endsWith('.sql')).sort()
  return db.tx(async (tx) => {
    // Two servers starting together must not run the same file twice.
    await tx.query('SELECT pg_advisory_xact_lock(727274)')
    await tx.query(
      'CREATE TABLE IF NOT EXISTS migrations (name text PRIMARY KEY, run_at timestamptz NOT NULL DEFAULT now())',
    )
    const done = new Set((await tx.query('SELECT name FROM migrations')).map((row) => row.name))
    const added = files.filter((name) => !done.has(name))
    for (const name of added) {
      await tx.exec(await readFile(new URL(name, FOLDER), 'utf8'))
      await tx.query('INSERT INTO migrations (name) VALUES ($1)', [name])
    }
    return added
  })
}
