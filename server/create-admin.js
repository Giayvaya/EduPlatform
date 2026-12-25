/**
 * Makes the one-time link that creates the first admin account.
 * The password is chosen in the browser and is never typed here.
 *
 *   npm run admin -- "+959..." "Name"
 *
 * Stop the local server first: the local database allows one program at a time.
 */
import { openConfiguredDatabase } from './config.js'
import { hashToken, newToken, normalisePhone } from './passwords.js'

const phone = normalisePhone(process.argv[2])
const name = process.argv[3]?.trim()
if (!phone || !name) {
  console.error('Usage: npm run admin -- "phone number" "name"')
  process.exit(1)
}

const db = await openConfiguredDatabase()
try {
  const [taken] = await db.query('SELECT 1 FROM users WHERE phone = $1', [phone])
  if (taken) throw new Error('This phone number already has an account.')
  const token = newToken()
  await db.query(
    `INSERT INTO invites (token_hash, purpose, role, phone, display_name, expires_at)
     VALUES ($1, 'join', 'admin', $2, $3, now() + interval '1 day')`,
    [hashToken(token), phone, name],
  )
  console.log(`Open this link within 24 hours and choose a password:\n\n  ${process.env.SITE_URL ?? 'http://127.0.0.1:5173'}/#/join/${token}\n`)
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
} finally {
  await db.close()
}
