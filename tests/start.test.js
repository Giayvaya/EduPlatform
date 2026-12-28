import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { openDatabase } from '../server/db/index.js'

test('the first start makes the data folder, and the next start keeps the data', async () => {
  const base = await mkdtemp(path.join(tmpdir(), 'eduplatform-start-'))
  const folder = path.join(base, 'new', 'database')
  try {
    const first = await openDatabase({ folder })
    await first.query("INSERT INTO migrations (name) VALUES ('kept')")
    await first.close()
    const second = await openDatabase({ folder })
    const rows = await second.query('SELECT name FROM migrations ORDER BY name')
    await second.close()
    assert.deepEqual(rows.map((row) => row.name), ['001_init.sql', '002_register.sql', '003_catalogue.sql', '004_watching.sql', '005_study.sql', '006_book_contents.sql', '007_paid_with.sql', '008_staff_only.sql', '009_email.sql', 'kept'])
  } finally {
    await rm(base, { recursive: true, force: true })
  }
})
