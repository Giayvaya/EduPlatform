import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { setTimeout as pause } from 'node:timers/promises'
import { openDatabase } from '../server/db/index.js'
import { startPostgres } from './postgres.js'

let postgres, db
before(async () => {
  postgres = await startPostgres()
  db = await openDatabase({ url: postgres.url })
})
after(async () => {
  await db.close()
  await postgres.close()
})

test('the server goes on after the database closed its connections', async (t) => {
  const logged = t.mock.method(console, 'error', () => {})
  await db.query('SELECT 1')
  postgres.cut()
  await pause(200)
  assert.ok(logged.mock.callCount() > 0, 'it is written in the log')
  assert.deepEqual(await db.query('SELECT 1 AS one'), [{ one: 1 }])
})

test('a transaction is undone when it fails, and tells the first error when the connection is lost', async (t) => {
  t.mock.method(console, 'error', () => {})
  const add = (tx) => tx.query("INSERT INTO login_attempts (phone_key, address_key, succeeded) VALUES ('undo', 'x', false)")
  await assert.rejects(db.tx(async (tx) => { await add(tx); throw new Error('stop') }), /stop/)
  await assert.rejects(db.tx(async (tx) => { await add(tx); postgres.cut(); await tx.query('SELECT 1') }), /terminated|ECONNRESET/)
  assert.deepEqual(await db.query("SELECT 1 FROM login_attempts WHERE phone_key = 'undo'"), [])
})
