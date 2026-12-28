import { randomInt, randomUUID } from 'node:crypto'
import { setTimeout as wait } from 'node:timers/promises'
import { need } from './http.js'
import { codeLetter } from './mail.js'
import { hashPassword, keyed } from './passwords.js'
import { Problem } from './problem.js'
import { codeDigits, normaliseEmail, normalisePhone, passwordProblem, registrationProblem } from './rules.js'
import { ADULT, ageOf } from './shapes.js'
import { LANGS, PRIVACY_VERSION } from './workflow.js'

const CODE_MINUTES = 10
const MAX_TRIES = 5
// Between two letters for one request. The page counts down the same time.
const RESEND_SECONDS = 60
// Letters to one address, however many people ask for them.
const MAX_LETTERS_HOUR = 5
const MAX_LETTERS_DAY = 10
// From one internet address in 15 minutes. A whole class may share one connection.
const MAX_REGISTRATIONS = 40
const MAX_FORGOTTEN = 40
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/

const UNUSED = `used_at IS NULL AND created_at > now() - interval '1 hour'`
const expired = () => new Problem(410, 'code_expired')
const languageOf = (body) => (LANGS.includes(body.lang) ? body.lang : 'en')
const typed = (body, field) => (typeof body[field] === 'string' ? body[field] : '')

/** The number may be left empty, but not wrong. */
export function optionalPhone(body) {
  if (!typed(body, 'phone').trim()) return null
  const phone = normalisePhone(body.phone)
  if (!phone) throw new Problem(400, 'phone_wrong')
  return phone
}

/**
 * Registering and a forgotten password. Both send a code of 6 digits to the address, and only the code goes on.
 * `answerAfter`: the shortest time in milliseconds before "forgot password" answers, so the time does not tell who has an account.
 */
export function createSignup({ db, secret, sendMail, registering, answerAfter, audit, startSession, countAttempt }) {
  const codeHash = (id, code) => keyed(secret, `${id}:${code}`)
  const newCode = () => String(randomInt(10 ** 6)).padStart(6, '0')

  /** Whether this address may get `more` letters. */
  async function mayWrite(email, more) {
    const [{ hour, day }] = await db.query(
      `SELECT coalesce(sum(sent) FILTER (WHERE created_at > now() - interval '1 hour'), 0)::int AS hour, coalesce(sum(sent), 0)::int AS day
       FROM email_codes WHERE email = $1 AND created_at > now() - interval '1 day'`,
      [email],
    )
    return hour + more <= MAX_LETTERS_HOUR && day + more <= MAX_LETTERS_DAY
  }

  /**
   * Sends the letter. When someone registers, a failure is told. For a forgotten password it is only logged, and an address
   * without an account gets nothing, because the visitor must not learn from the answer who has one.
   */
  async function deliver(row, code) {
    if (row.kind === 'reset' && !row.user_id) return
    try {
      await sendMail({ to: row.email, ...codeLetter({ kind: row.kind, code, lang: row.lang }) })
    } catch (error) {
      console.error('A letter could not be sent:', error)
      if (row.kind === 'register') throw new Problem(502, 'mail_failed')
    }
  }

  const waiting = ({ id }) => ({ id, seconds: RESEND_SECONDS, minutes: CODE_MINUTES })

  /** Keeps the request and sends its code. */
  async function askForCode({ kind, email, lang, details = null, userId = null }) {
    // Nobody finished these, so what was typed is forgotten.
    await db.query(`DELETE FROM email_codes WHERE created_at < now() - interval '1 day'`)
    await db.query(`UPDATE email_codes SET details = NULL WHERE details IS NOT NULL AND created_at < now() - interval '1 hour'`)
    const id = randomUUID()
    const code = newCode()
    const [row] = await db.query(
      `INSERT INTO email_codes (id, kind, email, lang, details, user_id, code_hash, expires_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, now() + make_interval(mins => $8)) RETURNING *`,
      [id, kind, email, lang, details && JSON.stringify(details), userId, codeHash(id, code), CODE_MINUTES],
    )
    const forget = () => db.query('DELETE FROM email_codes WHERE id = $1', [id])
    // Counted after it was written, so many requests at once are all counted.
    if (!(await mayWrite(email, 0))) {
      await forget()
      throw new Problem(429, 'too_many_codes')
    }
    try {
      await deliver(row, code)
    } catch (error) {
      await forget()
      throw error
    }
    return waiting(row)
  }

  /** A new code for the same request. The one before it stops working. */
  async function resend({ body }) {
    const over = () => new Problem(410, 'code_restart')
    if (!UUID.test(typed(body, 'id'))) throw over()
    if (!sendMail) throw new Problem(503, 'mail_off')
    return slowly(async () => {
      const [row] = await db.query(`SELECT email FROM email_codes WHERE id = $1 AND ${UNUSED}`, [body.id])
      if (!row) throw over()
      if (!(await mayWrite(row.email, 1))) throw new Problem(429, 'too_many_codes')
      const code = newCode()
      const [again] = await db.query(
        `UPDATE email_codes SET code_hash = $2, tries = 0, sent = sent + 1, sent_at = now(), expires_at = now() + make_interval(mins => $3)
         WHERE id = $1 AND ${UNUSED} AND sent_at <= now() - make_interval(secs => $4) RETURNING *`,
        [body.id, codeHash(body.id, code), CODE_MINUTES, RESEND_SECONDS],
      )
      if (!again) throw new Problem(429, 'code_wait')
      await deliver(again, code)
      return waiting(again)
    })
  }

  /** The request that this code belongs to. Every try is written first, so guesses sent at once are all counted. */
  async function matching(kind, body) {
    const code = codeDigits(body.code)
    if (!UUID.test(typed(body, 'id'))) throw expired()
    if (code.length !== 6) throw new Problem(400, 'code_wrong')
    const [row] = await db.query(
      `UPDATE email_codes SET tries = tries + 1
       WHERE id = $1 AND kind = $2 AND ${UNUSED} AND expires_at > now() AND tries < $3 RETURNING *`,
      [body.id, kind, MAX_TRIES],
    )
    if (!row) throw expired()
    if (row.code_hash !== codeHash(row.id, code)) throw row.tries < MAX_TRIES ? new Problem(400, 'code_wrong') : expired()
    return row
  }

  /** Marks the code as used. Two presses at the same moment make one account. */
  async function use(tx, row) {
    const used = await tx.query('UPDATE email_codes SET used_at = now(), details = NULL WHERE id = $1 AND used_at IS NULL RETURNING id', [row.id])
    if (!used.length) throw expired()
  }

  /** Otherwise a stranger could take the address of someone staff have just invited. */
  async function refuseInvited(tx, email) {
    const [invited] = await tx.query(
      `SELECT 1 FROM invites WHERE email = $1 AND purpose = 'join' AND used_at IS NULL AND expires_at > now()`,
      [email],
    )
    if (invited) throw new Problem(409, 'invite_waiting')
  }

  /** Step 1: what the student typed waits for the code. A student makes an account alone; everyone else needs a link from staff. */
  async function register({ req, body }) {
    if (!registering) throw new Problem(403, 'registration_closed')
    const name = need.text(body, 'name', 80)
    const problem = registrationProblem(body)
    if (problem) throw new Problem(400, problem)
    const { password, birthDate: birth } = body
    const email = normaliseEmail(body.email)
    const phone = optionalPhone(body)
    const guardian = ageOf(birth) < ADULT

    await countAttempt(req, 'register', email, MAX_REGISTRATIONS)
    const [taken] = await db.query('SELECT 1 FROM users WHERE email = $1', [email])
    if (taken) throw new Problem(409, 'email_taken')
    await refuseInvited(db, email)
    const details = { name, phone, birth, guardian, hash: await hashPassword(password), privacy: PRIVACY_VERSION }
    return askForCode({ kind: 'register', email, lang: languageOf(body), details })
  }

  /** Step 2: the code makes the account and signs in. */
  async function confirm({ res, body }) {
    if (!registering) throw new Problem(403, 'registration_closed')
    const row = await matching('register', body)
    if (!row.details) throw expired()
    const { name, phone, birth, guardian, hash, privacy } = row.details
    return db.tx(async (tx) => {
      await use(tx, row)
      await refuseInvited(tx, row.email)
      const [user] = await tx.query(
        `INSERT INTO users (email, phone, display_name, birth_date, guardian_agreed, role, password_hash, privacy_version, privacy_agreed_at)
         VALUES ($1, $2, $3, $4, $5, 'student', $6, $7, now())
         ON CONFLICT (email) DO NOTHING RETURNING id, display_name AS name, role`,
        [row.email, phone, name, birth, guardian, hash, privacy],
      )
      if (!user) throw new Problem(409, 'email_taken')
      await tx.query(
        `UPDATE login_attempts SET succeeded = true, user_id = $2 WHERE kind = 'register' AND login_key = $1 AND user_id IS NULL`,
        [keyed(secret, row.email), user.id],
      )
      await audit(tx, user, 'registered', user.id)
      await startSession(tx, res, user.id)
      return { user }
    })
  }

  const slowly = async (work) => {
    const [result] = await Promise.all([work(), wait(answerAfter)])
    return result
  }

  /** The same answer for every address, so nobody can test who has an account here. */
  async function forgot({ req, body }) {
    if (!sendMail) throw new Problem(503, 'mail_off')
    const email = normaliseEmail(body.email)
    if (!email) throw new Problem(400, 'email_wrong')
    await countAttempt(req, 'forgot', email, MAX_FORGOTTEN)
    return slowly(async () => {
      const [found] = await db.query('SELECT id FROM users WHERE email = $1 AND active', [email])
      return askForCode({ kind: 'reset', email, lang: languageOf(body), userId: found?.id })
    })
  }

  async function reset({ res, body }) {
    if (!UUID.test(typed(body, 'id'))) throw expired()
    const [asked] = await db.query(
      `SELECT c.email, u.phone FROM email_codes c LEFT JOIN users u ON u.id = c.user_id WHERE c.id = $1 AND c.kind = 'reset'`,
      [body.id],
    )
    if (!asked) throw expired()
    // Before the code, so a weak password does not use up a try.
    const password = typed(body, 'password')
    const problem = passwordProblem(password, asked.email, asked.phone)
    if (problem) throw new Problem(400, problem)
    const row = await matching('reset', body)
    const hash = await hashPassword(password)
    return db.tx(async (tx) => {
      await use(tx, row)
      const [user] = await tx.query(
        'UPDATE users SET password_hash = $2 WHERE id = $1 AND active RETURNING id, display_name AS name, role',
        [row.user_id, hash],
      )
      if (!user) throw expired()
      await tx.query('DELETE FROM sessions WHERE user_id = $1', [user.id])
      // Every other way to a new password ends too, and the wrong guesses from before are forgotten.
      await tx.query(`UPDATE email_codes SET used_at = now() WHERE user_id = $1 AND used_at IS NULL`, [user.id])
      await tx.query(`UPDATE invites SET expires_at = now() WHERE user_id = $1 AND purpose = 'reset' AND used_at IS NULL AND expires_at > now()`, [user.id])
      await tx.query(`DELETE FROM login_attempts WHERE kind = 'login' AND NOT succeeded AND login_key = $1`, [keyed(secret, row.email)])
      await audit(tx, user, 'password_reset', user.id)
      await startSession(tx, res, user.id)
      return { user }
    })
  }

  return [
    ['POST', '/register', null, register],
    ['POST', '/register/confirm', null, confirm],
    ['POST', '/codes/resend', null, resend],
    ['POST', '/password/forgot', null, forgot],
    ['POST', '/password/reset', null, reset],
  ]
}
