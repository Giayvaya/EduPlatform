/**
 * Makes a one-time link that creates an admin account, or lets an admin choose a new password.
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
  const [found] = await db.query('SELECT id, role FROM users WHERE phone = $1', [phone])
  if (found && found.role !== 'admin') throw new Error('This phone number already has an account that is not an admin.')
  const token = newToken()
  await db.query(
    `INSERT INTO invites (token_hash, purpose, role, phone, display_name, user_id, expires_at)
     VALUES ($1, $2, 'admin', $3, $4, $5, now() + interval '1 day')`,
    [hashToken(token), found ? 'reset' : 'join', phone, name, found?.id ?? null],
  )
  console.log(`Open this link within 24 hours and choose a password:\n\n  ${process.env.SITE_URL ?? 'http://127.0.0.1:5173'}/#/join/${token}\n`)
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
} finally {
  await db.close()
}
