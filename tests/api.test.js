import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { test } from 'node:test'
import handler from '../api/index.js'
import { startPostgres } from './postgres.js'

const NAMES = ['ACCOUNTS_OPEN', 'DATABASE_URL', 'APP_SECRET']

test('the public site opens accounts only when they are switched on, not when a database is connected', async () => {
  const before = NAMES.map((name) => [name, process.env[name]])
  const postgres = await startPostgres()
  const server = createServer(handler)
  await new Promise((done) => server.listen(0, '127.0.0.1', done))
  const ask = async () => {
    const response = await fetch(`http://127.0.0.1:${server.address().port}/api/me`)
    return { status: response.status, body: await response.json() }
  }
  try {
    process.env.DATABASE_URL = postgres.url
    process.env.APP_SECRET = 'only-for-this-test'.repeat(2)
    for (const value of [undefined, '', '0']) {
      if (value === undefined) delete process.env.ACCOUNTS_OPEN
      else process.env.ACCOUNTS_OPEN = value
      assert.deepEqual(await ask(), { status: 503, body: { error: { code: 'not_open' } } })
    }
    process.env.ACCOUNTS_OPEN = '1'
    const { status, body } = await ask()
    assert.equal(status, 200)
    assert.equal(body.user, null)
    delete process.env.DATABASE_URL
    assert.equal((await ask()).status, 503)
  } finally {
    for (const [name, value] of before) {
      if (value === undefined) delete process.env[name]
      else process.env[name] = value
    }
    await new Promise((done) => server.close(done))
    await postgres.close()
  }
})
