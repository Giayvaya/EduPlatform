import { Readable } from 'node:stream'
import { createBooks } from './books.js'
import { HAS_COURSE, ON_SALE, OPEN_MATERIAL, createCatalogue } from './catalogue.js'
import { contentProblems, evidenceWarnings, forStudent } from './content.js'
import { createExams } from './exams.js'
import { need, readCookie, readJson, requireSameOrigin, sendFile, sendJson, storable } from './http.js'
import { createLearning } from './learning.js'
import {
  checkPassword,
  hashPassword,
  hashToken,
  keyed,
  newToken,
  normalisePhone,
  passwordProblem,
} from './passwords.js'
import { materialHtml } from './pdf.js'
import { Problem } from './problem.js'
import { createQuestions } from './questions.js'
import { makeSampleStudent } from './sample-student.js'
import { EMBED_HOSTS, EXAMS, KINDS, LANGS, PRIVACY_VERSION, STAFF, TERMS_VERSION, canMove, isStaff } from './workflow.js'

const COOKIE = 'edu_session'
const SESSION_DAYS = 30
const INVITE_DAYS = 7
// A student can stay signed in on this many devices.
const MAX_DEVICES = 2
// From one address in 15 minutes. A whole class may share one connection.
const MAX_REGISTRATIONS = 40
// Sign-ins that are still being checked count as wrong ones, so this is far above one class.
const MAX_LOGINS = 120
const MAX_LOGINS_PER_PHONE = 5
const MAX_VIDEO_BYTES = 4 * 1024 ** 3
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/

const missing = () => new Problem(404, 'not_found')
// The end of the course's own period, from today. A course without one has no end. $2 is the course.
const COURSE_END = 'now() + make_interval(days => (SELECT days FROM courses WHERE slug = $2))'

/**
 * Builds the request handler.
 * deps: { db, storage, draft, printPdf, secret, secure, recruiting, registering, payments, addressOf }
 */
export async function createApp(deps) {
  const { db, storage, draft, printPdf, secret, secure = false, recruiting = false, registering = false, payments = 'off', addressOf } = deps
  // Checked when the phone number is unknown, so both cases take the same time.
  const decoy = await hashPassword(newToken())

  const audit = (tx, user, action, target, detail = {}) =>
    tx.query('INSERT INTO audit_log (actor_id, action, target, detail) VALUES ($1, $2, $3, $4)', [
      user?.id ?? null,
      action,
      target,
      JSON.stringify(detail),
    ])

  // ------------------------------------------------------------- accounts

  const cookie = (value, seconds) =>
    `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${seconds}${secure ? '; Secure' : ''}`

  /** Who is asking, and from which session (device). */
  async function currentUser(req) {
    const token = readCookie(req, COOKIE)
    if (!token) return {}
    const session = hashToken(token)
    const [found] = await db.query(
      `SELECT u.id, u.display_name AS name, u.role, u.can_see_materials AS materials,
              EXISTS (SELECT 1 FROM teachers t WHERE t.user_id = u.id AND t.can_answer) AS answers, s.last_seen_at < now() - interval '5 minutes' AS away FROM sessions s JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = $1 AND s.expires_at > now() AND u.active`,
      [session],
    )
    if (!found) return {}
    const { away, ...user } = found
    // Not on every request: one write in five minutes is enough to know the oldest device.
    if (away) await db.query('UPDATE sessions SET last_seen_at = now() WHERE token_hash = $1', [session])
    return { user, session }
  }

  async function startSession(tx, res, userId) {
    const token = newToken()
    await tx.query('DELETE FROM sessions WHERE expires_at < now()')
    await tx.query(
      `INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, now() + make_interval(days => $3))`,
      [hashToken(token), userId, SESSION_DAYS],
    )
    const [{ role }] = await tx.query('UPDATE users SET last_login_at = now() WHERE id = $1 RETURNING role', [userId])
    res.setHeader('Set-Cookie', cookie(token, SESSION_DAYS * 86400))
    if (role !== 'student') return 0
    // The device that was used longest ago is signed out.
    const removed = await tx.query(
      `DELETE FROM sessions WHERE token_hash IN
         (SELECT token_hash FROM sessions WHERE user_id = $1 AND token_hash <> $2 ORDER BY last_seen_at DESC, created_at DESC OFFSET $3)
       RETURNING 1 AS one`,
      [userId, hashToken(token), MAX_DEVICES - 1],
    )
    return removed.length
  }

  /** `may` holds what staff have switched on for a teacher. */
  const me = async ({ user }) => ({
    user: user ? { id: user.id, name: user.name, role: user.role } : null,
    may: { materials: user?.materials ?? false, answers: user?.answers ?? false },
    recruiting,
    registering,
    payments,
  })

  async function login({ req, res, body }) {
    const phone = normalisePhone(body.phone)
    const password = typeof body.password === 'string' ? body.password.slice(0, 200) : ''
    const phoneKey = keyed(secret, phone ?? String(body.phone).slice(0, 40))
    const addressKey = keyed(secret, addressOf(req))
    // The attempt is written first, so many guesses sent at once are all counted.
    const [{ id }] = await db.query(
      'INSERT INTO login_attempts (phone_key, address_key, succeeded) VALUES ($1, $2, false) RETURNING id',
      [phoneKey, addressKey],
    )
    const [count] = await db.query(
      `SELECT count(*) FILTER (WHERE phone_key = $1)::int AS phone,
              count(*) FILTER (WHERE address_key = $2)::int AS address
       FROM login_attempts
       WHERE kind = 'login' AND NOT succeeded AND created_at > now() - interval '15 minutes'
         AND (phone_key = $1 OR address_key = $2)`,
      [phoneKey, addressKey],
    )
    if (count.phone > MAX_LOGINS_PER_PHONE || count.address > MAX_LOGINS) {
      // Not counted, or a stranger could keep someone locked out for ever.
      await db.query('DELETE FROM login_attempts WHERE id = $1', [id])
      throw new Problem(429, 'too_many_attempts')
    }
    const [found] = await db.query('SELECT id, password_hash, active FROM users WHERE phone = $1', [phone])
    const correct = await checkPassword(password, found?.password_hash ?? decoy)
    if (!found || !correct || !found.active) throw new Problem(401, 'login_wrong')
    const signedOut = await db.tx(async (tx) => {
      await tx.query('UPDATE login_attempts SET succeeded = true, user_id = $2 WHERE id = $1', [id, found.id])
      return startSession(tx, res, found.id)
    })
    const [user] = await db.query('SELECT id, display_name AS name, role FROM users WHERE id = $1', [found.id])
    return { user, signedOut }
  }

  /** Opens the site as an invented student. Only where payments are tests, so never on a public site. */
  async function sampleStudent({ res }) {
    if (payments !== 'test') throw missing()
    await db.tx(async (tx) => startSession(tx, res, await makeSampleStudent(tx)))
    return {}
  }

  /** A student makes an account alone. Everyone else needs a link from staff. */
  async function register({ req, res, body }) {
    if (!registering) throw new Problem(403, 'registration_closed')
    const name = need.text(body, 'name', 80)
    const phone = normalisePhone(body.phone)
    if (!phone) throw new Problem(400, 'phone_wrong')
    const password = String(body.password ?? '')
    const problem = passwordProblem(password, phone)
    if (problem) throw new Problem(400, problem)
    if (body.acceptTerms !== true) throw new Problem(400, 'terms_needed')

    // Written before the answer, so nobody can test a long list of numbers here.
    const addressKey = keyed(secret, addressOf(req))
    const [{ id }] = await db.query(
      `INSERT INTO login_attempts (kind, phone_key, address_key, succeeded) VALUES ('register', $1, $2, false) RETURNING id`,
      [keyed(secret, phone), addressKey],
    )
    const [{ count }] = await db.query(
      `SELECT count(*)::int AS count FROM login_attempts
       WHERE kind = 'register' AND address_key = $1 AND created_at > now() - interval '15 minutes'`,
      [addressKey],
    )
    if (count > MAX_REGISTRATIONS) {
      await db.query('DELETE FROM login_attempts WHERE id = $1', [id])
      throw new Problem(429, 'too_many_attempts')
    }
    // Otherwise a stranger could take the number of someone staff have just invited.
    const [invited] = await db.query(
      `SELECT 1 FROM invites WHERE phone = $1 AND purpose = 'join' AND used_at IS NULL AND expires_at > now()`,
      [phone],
    )
    if (invited) throw new Problem(409, 'invite_waiting')

    const hash = await hashPassword(password)
    return db.tx(async (tx) => {
      const [user] = await tx.query(
        `INSERT INTO users (phone, display_name, role, password_hash, phone_confirmed, privacy_version, privacy_agreed_at)
         VALUES ($1, $2, 'student', $3, false, $4, now())
         ON CONFLICT (phone) DO NOTHING RETURNING id, display_name AS name, role`,
        [phone, name, hash, PRIVACY_VERSION],
      )
      if (!user) throw new Problem(409, 'phone_taken')
      await tx.query('UPDATE login_attempts SET succeeded = true, user_id = $2 WHERE id = $1', [id, user.id])
      await audit(tx, user, 'registered', user.id)
      await startSession(tx, res, user.id)
      return { user }
    })
  }

  async function logout({ req, res }) {
    await db.query('DELETE FROM sessions WHERE token_hash = $1', [hashToken(readCookie(req, COOKIE) ?? '')])
    res.setHeader('Set-Cookie', cookie('', 0))
    return {}
  }

  async function changePassword({ user, res, body }) {
    const [row] = await db.query('SELECT phone, password_hash FROM users WHERE id = $1', [user.id])
    if (!(await checkPassword(String(body.current ?? '').slice(0, 200), row.password_hash))) {
      throw new Problem(401, 'password_current')
    }
    const next = String(body.next ?? '')
    const problem = passwordProblem(next, row.phone)
    if (problem) throw new Problem(400, problem)
    const hash = await hashPassword(next)
    await db.tx(async (tx) => {
      await tx.query('UPDATE users SET password_hash = $2 WHERE id = $1', [user.id, hash])
      await tx.query('DELETE FROM sessions WHERE user_id = $1', [user.id])
      await audit(tx, user, 'password_changed', user.id)
      await startSession(tx, res, user.id)
    })
    return {}
  }

  async function makeInvite(tx, user, fields) {
    const token = newToken()
    const { purpose = 'join', role, phone, name, userId = null, applicationId = null, courseSlug = null } = fields
    // A newer link replaces older unused ones for the same person.
    await tx.query('UPDATE invites SET expires_at = now() WHERE phone = $1 AND used_at IS NULL AND expires_at > now()', [phone])
    const [{ id }] = await tx.query(
      `INSERT INTO invites (token_hash, purpose, role, phone, display_name, user_id, application_id, course_slug, created_by, expires_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, now() + make_interval(days => $10)) RETURNING id`,
      [hashToken(token), purpose, role, phone, name, userId, applicationId, courseSlug, user?.id ?? null, INVITE_DAYS],
    )
    await audit(tx, user, `invite_${purpose}`, id, { role })
    return { token, days: INVITE_DAYS }
  }

  async function openInvite(tx, token, lock = '') {
    const [invite] = await tx.query(
      `SELECT * FROM invites WHERE token_hash = $1 AND used_at IS NULL AND expires_at > now() ${lock}`,
      [hashToken(token)],
    )
    if (!invite) throw new Problem(410, 'invite_used')
    return invite
  }

  async function showInvite({ params }) {
    const invite = await openInvite(db, params[0])
    return { purpose: invite.purpose, role: invite.role, name: invite.display_name }
  }

  async function acceptInvite({ params, body, res }) {
    const waiting = await openInvite(db, params[0])
    const password = String(body.password ?? '')
    const problem = passwordProblem(password, waiting.phone)
    if (problem) throw new Problem(400, problem)
    const teacher = waiting.purpose === 'join' && waiting.role === 'instructor'
    if (teacher && body.acceptTerms !== true) throw new Problem(400, 'terms_needed')
    const hash = await hashPassword(password)
    const role = await db.tx(async (tx) => {
      // Locked, so the same link used twice at once still works only once.
      const invite = await openInvite(tx, params[0], 'FOR UPDATE')
      await tx.query('UPDATE invites SET used_at = now() WHERE id = $1', [invite.id])
      let userId = invite.user_id
      if (invite.purpose === 'reset') {
        await tx.query('UPDATE users SET password_hash = $2, phone_confirmed = true WHERE id = $1', [userId, hash])
        await tx.query('DELETE FROM sessions WHERE user_id = $1', [userId])
      } else {
        if (userId) {
          // A student who becomes an instructor or staff keeps the same account.
          await tx.query(
            'UPDATE users SET display_name = $2, role = $3, password_hash = $4, phone_confirmed = true WHERE id = $1',
            [userId, invite.display_name, invite.role, hash],
          )
          await tx.query('DELETE FROM sessions WHERE user_id = $1', [userId])
        } else {
          const [created] = await tx.query(
            'INSERT INTO users (phone, display_name, role, password_hash) VALUES ($1, $2, $3, $4) RETURNING id',
            [invite.phone, invite.display_name, invite.role, hash],
          )
          userId = created.id
        }
        if (teacher) {
          await tx.query('INSERT INTO instructors (user_id, application_id, terms_version) VALUES ($1, $2, $3)', [
            userId,
            invite.application_id,
            TERMS_VERSION,
          ])
        }
        if (invite.course_slug) {
          await tx.query(`INSERT INTO enrollments (user_id, course_slug, granted_by, ends_at) VALUES ($1, $2, $3, ${COURSE_END})`, [
            userId,
            invite.course_slug,
            invite.created_by,
          ])
        }
      }
      const [account] = await tx.query('SELECT active, role FROM users WHERE id = $1', [userId])
      await audit(tx, { id: userId }, `accepted_${invite.purpose}`, invite.id)
      if (account.active) await startSession(tx, res, userId)
      return account.role
    })
    return { role }
  }

  // --------------------------------------------------------------- people

  /** The newest accounts, or with `text` those whose name or phone number has it. */
  const people = ({ body }) => {
    const text = body ? need.text(body, 'text', 80) : ''
    const typed = text.replace(/[၀-၉]/g, (digit) => digit.charCodeAt(0) - 0x1040).replace(/\D/g, '')
    // 09 123 and +95 9 123 are the same number, and a part of a number can begin with 0 as well.
    const numbers = [typed, typed.replace(/^0+/, ''), (normalisePhone(text) ?? '').slice(1)].filter(Boolean)
    return db
      .query(
        `SELECT u.id, u.display_name AS name, u.phone, u.role, u.active, u.phone_confirmed, u.last_login_at, u.can_see_materials AS materials,
                coalesce(json_agg(json_build_object('slug', e.course_slug, 'endsAt', e.ends_at) ORDER BY e.starts_at)
                  FILTER (WHERE e.course_slug IS NOT NULL), '[]') AS courses
         FROM users u LEFT JOIN enrollments e ON e.user_id = u.id
         WHERE strpos(lower(u.display_name), lower($1)) > 0 OR EXISTS (SELECT 1 FROM unnest($2::text[]) AS part WHERE strpos(u.phone, part) > 0)
         GROUP BY u.id ORDER BY u.created_at DESC LIMIT 500`,
        [text, numbers],
      )
      .then((list) => ({ people: list }))
  }

  /** The student account this number already has, when it may become another role. */
  async function studentWith(tx, phone, role) {
    const [found] = await tx.query('SELECT id, role FROM users WHERE phone = $1', [phone])
    if (found && (found.role !== 'student' || role === 'student')) throw new Problem(409, 'phone_taken')
    return found?.id ?? null
  }

  async function invitePerson({ user, body }) {
    const role = need.oneOf(body, 'role', user.role === 'admin' ? ['student', 'instructor', 'staff'] : ['student', 'instructor'])
    const name = need.text(body, 'name', 80)
    const phone = normalisePhone(body.phone)
    if (!phone) throw new Problem(400, 'phone_wrong')
    const courseSlug = role === 'student' ? await existingCourse(body) : null
    return db.tx(async (tx) =>
      makeInvite(tx, user, { role, name, phone, courseSlug, userId: await studentWith(tx, phone, role) }),
    )
  }

  /** Staff manage students and instructors. Only an admin manages staff. */
  async function managedPerson(user, id) {
    const [person] = await db.query('SELECT id, phone, display_name AS name, role FROM users WHERE id = $1', [id])
    if (!person) throw missing()
    if (person.id === user.id || person.role === 'admin' || (person.role === 'staff' && user.role !== 'admin')) {
      throw new Problem(403, 'not_allowed')
    }
    return person
  }

  async function resetPerson({ user, params }) {
    const { id, ...person } = await managedPerson(user, params[0])
    return db.tx((tx) => makeInvite(tx, user, { ...person, purpose: 'reset', userId: id }))
  }

  async function setActive({ user, params, body }) {
    const person = await managedPerson(user, params[0])
    const active = body.active === true
    await db.tx(async (tx) => {
      await tx.query('UPDATE users SET active = $2 WHERE id = $1', [person.id, active])
      if (!active) {
        await tx.query('DELETE FROM sessions WHERE user_id = $1', [person.id])
        await tx.query('UPDATE invites SET expires_at = now() WHERE user_id = $1 AND used_at IS NULL', [person.id])
      }
      await audit(tx, user, active ? 'account_enabled' : 'account_disabled', person.id)
    })
    return {}
  }

  /** Teachers open the printed materials only after staff switch this on for their account. */
  async function setMaterials({ user, params, body }) {
    const person = await managedPerson(user, params[0])
    if (person.role !== 'instructor') throw new Problem(400, 'teachers_only')
    const allowed = body.allowed === true
    await db.tx(async (tx) => {
      await tx.query('UPDATE users SET can_see_materials = $2 WHERE id = $1', [person.id, allowed])
      await audit(tx, user, allowed ? 'materials_allowed' : 'materials_stopped', person.id)
    })
    return {}
  }

  async function enrol({ user, params, body }) {
    const person = await managedPerson(user, params[0])
    if (person.role !== 'student') throw new Problem(400, 'students_only')
    const slug = await existingCourse(body)
    // Nothing: the course's own period. 'none': no end. A number: that many days from now, and 0 ends it today.
    const period = String(body.period ?? '')
    if (!/^(none|\d{1,4})?$/.test(period)) throw new Problem(400, 'field_missing', { field: 'period' })
    const end = period === '' ? COURSE_END : period === 'none' ? 'NULL' : `now() + make_interval(days => ${Number(period)})`
    await db.tx(async (tx) => {
      await tx.query(
        `INSERT INTO enrollments (user_id, course_slug, granted_by, ends_at) VALUES ($1, $2, $3, ${end})
         ON CONFLICT (user_id, course_slug) DO UPDATE SET granted_by = excluded.granted_by, ends_at = excluded.ends_at,
           starts_at = CASE WHEN enrollments.ends_at <= now() THEN now() ELSE enrollments.starts_at END`,
        [person.id, slug, user.id],
      )
      await audit(tx, user, 'enrolled', person.id, { course: slug, period })
    })
    return {}
  }

  async function existingCourse(body) {
    const slug = need.text(body, 'courseSlug', 80)
    const [course] = await db.query('SELECT slug FROM courses WHERE slug = $1', [slug])
    if (!course) throw new Problem(400, 'field_missing', { field: 'courseSlug' })
    return slug
  }

  // ---------------------------------------------------------- recruitment

  async function apply({ user, body }) {
    if (!recruiting && !isStaff(user)) throw new Problem(403, 'recruiting_closed')
    const phone = normalisePhone(body.phone)
    if (!phone) throw new Problem(400, 'phone_wrong')
    const values = [
      need.text(body, 'name', 80),
      phone,
      need.oneOf(body, 'exam', EXAMS),
      need.text(body, 'experience', 4000),
      need.link(body, 'sampleUrl'),
    ]
    const [open] = await db.query(`SELECT 1 FROM applications WHERE phone = $1 AND status IN ('new', 'reviewing')`, [phone])
    // The same answer as a new application, so nobody can test who has applied.
    if (open) return {}
    await db.query('INSERT INTO applications (name, phone, exam, experience, sample_url) VALUES ($1, $2, $3, $4, $5)', values)
    return {}
  }

  const applications = () =>
    db.query('SELECT * FROM applications ORDER BY created_at DESC LIMIT 500').then((list) => ({ applications: list }))

  async function reviewApplication({ user, params, body }) {
    const status = need.oneOf(body, 'status', ['reviewing', 'approved', 'rejected'])
    const note = need.text(body, 'note', 2000, { optional: true })
    return db.tx(async (tx) => {
      const [application] = await tx.query(
        `UPDATE applications SET status = $2, staff_note = $3, reviewed_by = $4, reviewed_at = now()
         WHERE id = $1 AND status IN ('new', 'reviewing') RETURNING *`,
        [params[0], status, note, user.id],
      )
      if (!application) throw new Problem(409, 'already_done')
      await audit(tx, user, `application_${status}`, application.id)
      if (status !== 'approved') return {}
      return {
        invite: await makeInvite(tx, user, {
          role: 'instructor',
          name: application.name,
          phone: application.phone,
          applicationId: application.id,
          userId: await studentWith(tx, application.phone, 'instructor'),
        }),
      }
    })
  }

  // ----------------------------------------------------------- production

  /** The submission, if this user may see it. */
  async function visibleSubmission(user, id) {
    const [submission] = await db.query(
      `SELECT s.*, coalesce(u.display_name, t.name_en, '') AS instructor, s.instructor_id IS NULL AS by_staff, c.exam, c.lang AS course_lang, c.title_my, c.title_en, c.title_ko
       FROM submissions s JOIN courses c ON c.slug = s.course_slug
       LEFT JOIN users u ON u.id = s.instructor_id LEFT JOIN teachers t ON t.id = c.teacher_id
       WHERE s.id = $1`,
      [id],
    )
    if (!submission || !(isStaff(user) || submission.instructor_id === user.id)) throw missing()
    return submission
  }

  const submissions = async ({ user }) => ({
    submissions: await db.query(
      `SELECT s.id, s.title, s.course_slug, s.status, s.updated_at, coalesce(u.display_name, t.name_en, '') AS instructor,
              (SELECT count(DISTINCT kind)::int FROM materials m WHERE m.submission_id = s.id AND m.status = 'approved') AS approved
       FROM submissions s JOIN courses c ON c.slug = s.course_slug
       LEFT JOIN users u ON u.id = s.instructor_id LEFT JOIN teachers t ON t.id = c.teacher_id
       WHERE $1 OR s.instructor_id = $2 ORDER BY s.updated_at DESC LIMIT 500`,
      [isStaff(user), user.id],
    ),
  })

  async function showSubmission({ user, params }) {
    const submission = await visibleSubmission(user, params[0])
    const [files, materials, runs, history, lessons] = await Promise.all([
      db.query('SELECT id, area, original_name, mime, bytes, created_at FROM files WHERE submission_id = $1 ORDER BY created_at DESC', [submission.id]),
      db.query(
        `SELECT DISTINCT ON (kind) id, kind, version, lang, status, source, content, warnings, pdf_file_id, created_at
         FROM materials WHERE submission_id = $1 ORDER BY kind, version DESC`,
        [submission.id],
      ),
      isStaff(user)
        ? db.query(
            // A run this old was cut off by a crash. `generate` closes it on the next try.
            `SELECT DISTINCT ON (kind) kind, started_at,
                    CASE WHEN stale THEN 'failed' ELSE status END AS status,
                    CASE WHEN stale THEN 'ai_interrupted' ELSE error_code END AS error_code
             FROM (SELECT *, status = 'running' AND started_at < now() - interval '20 minutes' AS stale FROM ai_runs) runs
             WHERE submission_id = $1 ORDER BY kind, started_at DESC`,
            [submission.id],
          )
        : [],
      db.query(
        `SELECT a.action, a.created_at, u.display_name AS actor FROM audit_log a LEFT JOIN users u ON u.id = a.actor_id
         WHERE a.target = $1 ORDER BY a.id DESC LIMIT 30`,
        [submission.id],
      ),
      db.query('SELECT id, is_free, live, position, video_embed FROM lessons WHERE submission_id = $1', [submission.id]),
    ])
    return { submission, files, materials, runs, history, lesson: lessons[0] ?? null }
  }

  async function reviseSubmission({ user, params, body }) {
    const submission = await visibleSubmission(user, params[0])
    const byStaff = submission.by_staff && isStaff(user)
    if (!byStaff && submission.instructor_id !== user.id) throw new Problem(403, 'not_allowed')
    // Staff add the transcript of a bought recording whenever they have it.
    const allowed = byStaff ? ['submitted', 'changes_requested', 'in_production'] : ['submitted', 'changes_requested']
    if (!allowed.includes(submission.status)) throw new Problem(409, 'status_changed')
    const [saved] = await db.query(
      `UPDATE submissions SET title = $2, transcript = $3, video_link = $4, updated_at = now()
       WHERE id = $1 AND status = ANY($5) RETURNING id`,
      [submission.id, need.text(body, 'title', 160), need.text(body, 'transcript', 200000, { optional: byStaff }), need.link(body, 'videoLink'), allowed],
    )
    // Staff may have started production between the check and the save.
    if (!saved) throw new Problem(409, 'status_changed')
    return {}
  }

  async function uploadVideo({ user, params, req }) {
    const submission = await visibleSubmission(user, params[0])
    const allowed = isStaff(user)
      ? ['submitted', 'changes_requested', 'in_production', 'ready', 'unpublished']
      : ['submitted', 'changes_requested']
    if (!allowed.includes(submission.status)) throw new Problem(409, 'status_changed')
    // Refused before reading. Stopping half-way would cut the connection and lose this message.
    if (Number(req.headers['content-length']) > MAX_VIDEO_BYTES) throw new Problem(413, 'file_large')
    let name = 'video'
    try {
      name = storable(decodeURIComponent(req.headers['x-file-name'] ?? '').slice(0, 200)) || name
    } catch {
      // A badly encoded name is only a label. Keep the default.
    }
    const saved = await storage.save('raw-video', req, {
      types: ['video/mp4', 'video/webm'],
      maxBytes: MAX_VIDEO_BYTES,
    })
    await keepFile('raw-video', saved.id, () =>
      db.tx(async (tx) => {
        // An upload can take an hour. The lesson may have moved on meanwhile.
        const [now] = await tx.query('SELECT status FROM submissions WHERE id = $1 FOR UPDATE', [submission.id])
        if (!allowed.includes(now.status)) throw new Problem(409, 'status_changed')
        await insertFile(tx, user, 'raw-video', submission.id, name, saved)
        await audit(tx, user, 'video_uploaded', submission.id)
      }),
    )
    return { id: saved.id }
  }

  /** Runs `work`. If it fails, the file it was about to record is removed. */
  async function keepFile(area, fileId, work) {
    try {
      return await work()
    } catch (error) {
      await storage.remove(area, fileId).catch((problem) => console.error('Could not remove a file:', problem))
      throw error
    }
  }

  const insertFile = (tx, user, area, submissionId, name, saved) =>
    tx.query(
      `INSERT INTO files (id, area, submission_id, original_name, mime, bytes, sha256, uploaded_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [saved.id, area, submissionId, name, saved.mime, saved.bytes, saved.sha256, user.id],
    )

  async function generate({ user, params, body }) {
    const kind = params[1]
    const lang = need.oneOf(body, 'lang', LANGS)
    const submission = await visibleSubmission(user, params[0])
    if (submission.status !== 'in_production') throw new Problem(409, 'status_changed')
    if (submission.transcript.length < 200) throw new Problem(400, 'transcript_short')

    // A run left behind by a crash must not block this lesson for ever.
    await db.query(
      `UPDATE ai_runs SET status = 'failed', error_code = 'ai_interrupted', finished_at = now()
       WHERE submission_id = $1 AND status = 'running' AND started_at < now() - interval '20 minutes'`,
      [submission.id],
    )
    const [run] = await db.query(
      `INSERT INTO ai_runs (submission_id, kind, status, started_by) VALUES ($1, $2, 'running', $3)
       ON CONFLICT DO NOTHING RETURNING id`,
      [submission.id, kind, user.id],
    )
    if (!run) throw new Problem(409, 'ai_running')

    try {
      const result = await draft({
        kind,
        lang,
        title: submission.title,
        course: submission.title_en,
        transcript: submission.transcript,
      })
      if (contentProblems(kind, result.content).length) throw new Problem(502, 'ai_bad_output')
      const warnings = evidenceWarnings(kind, result.content, submission.transcript)
      return await db.tx(async (tx) => {
        await tx.query(
          `UPDATE ai_runs SET status = 'done', model = $2, input_tokens = $3, output_tokens = $4, finished_at = now() WHERE id = $1`,
          [run.id, result.model, result.inputTokens, result.outputTokens],
        )
        return addMaterial(tx, user, submission, { kind, lang, content: result.content, warnings, source: 'ai' })
      })
    } catch (error) {
      await db.query(`UPDATE ai_runs SET status = 'failed', error_code = $2, finished_at = now() WHERE id = $1`, [
        run.id,
        error instanceof Problem ? error.code : 'server_error',
      ])
      throw error
    }
  }

  async function addMaterial(tx, user, submission, { kind, lang, content, warnings, source }) {
    // Locking the lesson keeps version numbers in order and stops a status change half-way.
    const [now] = await tx.query('SELECT status FROM submissions WHERE id = $1 FOR UPDATE', [submission.id])
    if (now.status !== 'in_production') throw new Problem(409, 'status_changed')
    const [row] = await tx.query(
      `INSERT INTO materials (submission_id, kind, version, lang, source, content, warnings, created_by)
       SELECT $1, $2, coalesce(max(version), 0) + 1, $3, $4, $5, $6, $7
       FROM materials WHERE submission_id = $1 AND kind = $2 RETURNING id, version`,
      [submission.id, kind, lang, source, JSON.stringify(content), JSON.stringify(warnings), user.id],
    )
    await audit(tx, user, `${kind}_${source}_draft`, submission.id, { version: row.version })
    return row
  }

  async function writeMaterial({ user, params, body }) {
    const kind = params[1]
    const lang = need.oneOf(body, 'lang', LANGS)
    const submission = await visibleSubmission(user, params[0])
    const problems = contentProblems(kind, body.content)
    if (problems.length) throw new Problem(400, 'content_wrong', { problems: problems.slice(0, 10) })
    const warnings = evidenceWarnings(kind, body.content, submission.transcript)
    return db.tx((tx) => addMaterial(tx, user, submission, { kind, lang, content: body.content, warnings, source: 'staff' }))
  }

  async function reviewMaterial({ user, params, body }) {
    const status = need.oneOf(body, 'status', ['approved', 'rejected'])
    return db.tx(async (tx) => {
      // Only the newest version, so an old draft cannot be approved by mistake.
      const [material] = await tx.query(
        `UPDATE materials m SET status = $2, reviewed_by = $3, reviewed_at = now()
         WHERE m.id = $1 AND m.status = 'draft'
           AND m.version = (SELECT max(version) FROM materials x WHERE x.submission_id = m.submission_id AND x.kind = m.kind)
           AND EXISTS (SELECT 1 FROM submissions s WHERE s.id = m.submission_id AND s.status = 'in_production')
         RETURNING submission_id, kind`,
        [params[0], status, user.id],
      )
      if (!material) throw new Problem(409, 'already_done')
      await audit(tx, user, `${material.kind}_${status}`, material.submission_id)
      return {}
    })
  }

  async function makePdf({ user, params }) {
    const [material] = await db.query(
      `SELECT m.*, c.title_my, c.title_en, c.title_ko FROM materials m
       JOIN submissions s ON s.id = m.submission_id JOIN courses c ON c.slug = s.course_slug
       WHERE m.id = $1 AND m.status = 'approved'`,
      [params[0]],
    )
    if (!material) throw new Problem(409, 'approve_first')
    if (material.pdf_file_id) return { id: material.pdf_file_id }
    const pdf = await printPdf(
      materialHtml({ ...material, course: material[`title_${material.lang}`] || material.title_en }),
    )
    const saved = await storage.save('materials', Readable.from([pdf]), {
      types: ['application/pdf'],
      maxBytes: 100 * 1024 ** 2,
    })
    const name = `${storable(material.content.title.slice(0, 120))}.pdf`
    await keepFile('materials', saved.id, () =>
      db.tx(async (tx) => {
        await insertFile(tx, user, 'materials', material.submission_id, name, saved)
        const [first] = await tx.query(
          'UPDATE materials SET pdf_file_id = $2 WHERE id = $1 AND pdf_file_id IS NULL RETURNING id',
          [material.id, saved.id],
        )
        // Someone else made the same PDF at the same moment. Theirs stays.
        if (!first) throw new Problem(409, 'already_done')
        await audit(tx, user, `${material.kind}_pdf`, material.submission_id)
      }),
    )
    return { id: saved.id }
  }

  async function move({ user, params, body }) {
    const submission = await visibleSubmission(user, params[0])
    const to = String(body.to)
    const own = submission.instructor_id === user.id && submission.status === 'changes_requested' && to === 'submitted'
    if (!own && !isStaff(user)) throw new Problem(403, 'not_allowed')
    if (!canMove(submission.status, to)) throw new Problem(409, 'move_refused')
    const note = to === 'changes_requested' ? need.text(body, 'note', 2000) : ''

    let copy = null
    if (to === 'published') copy = await prepareVideo(submission, body)

    const change = async (tx) => {
      const [moved] = await tx.query(
        `UPDATE submissions SET status = $3, staff_note = $4, updated_at = now() WHERE id = $1 AND status = $2 RETURNING id`,
        [submission.id, submission.status, to, note],
      )
      if (!moved) throw new Problem(409, 'status_changed')
      if (to === 'ready') await requireAllApproved(tx, submission.id)
      if (to === 'published') await publish(tx, user, submission, body, copy)
      if (to === 'unpublished') {
        await tx.query('UPDATE lessons SET live = false WHERE submission_id = $1', [submission.id])
      }
      await audit(tx, user, `moved_to_${to}`, submission.id)
      return {}
    }
    return copy?.isNew ? keepFile('published-video', copy.file.id, () => db.tx(change)) : db.tx(change)
  }

  async function requireAllApproved(tx, submissionId) {
    const rows = await tx.query(
      `SELECT DISTINCT ON (kind) kind, status, pdf_file_id FROM materials
       WHERE submission_id = $1 ORDER BY kind, version DESC`,
      [submissionId],
    )
    const left = KINDS.filter((kind) => !rows.some((row) => row.kind === kind && row.status === 'approved'))
    if (left.length) throw new Problem(409, 'materials_left', { kinds: left })
    const noPdf = rows.filter((row) => row.kind !== 'quiz' && !row.pdf_file_id).map((row) => row.kind)
    if (noPdf.length) throw new Problem(409, 'pdf_left', { kinds: noPdf })
  }

  /** A hosted player link, or a copy of the uploaded recording. */
  async function prepareVideo(submission, body) {
    const embed = need.link(body, 'videoEmbed')
    if (embed) {
      if (!EMBED_HOSTS.includes(new URL(embed).host)) throw new Problem(400, 'embed_host')
      if (body.isFree !== true) throw new Problem(400, 'embed_free_only')
      return { embed }
    }
    const [raw] = await db.query(
      `SELECT * FROM files WHERE submission_id = $1 AND area = 'raw-video' ORDER BY created_at DESC LIMIT 1`,
      [submission.id],
    )
    if (!raw) throw new Problem(409, 'video_missing')
    const [done] = await db.query(
      `SELECT * FROM files WHERE submission_id = $1 AND area = 'published-video' AND sha256 = $2`,
      [submission.id, raw.sha256],
    )
    if (done) return { file: done }
    return { file: { ...raw, id: await storage.copy('raw-video', raw.id, 'published-video') }, isNew: true }
  }

  async function publish(tx, user, submission, body, video) {
    if (video.isNew) {
      await insertFile(tx, user, 'published-video', submission.id, video.file.original_name, video.file)
    }
    const position = Number.isInteger(body.position) && body.position > 0 && body.position < 1000 ? body.position : 1
    await tx.query(
      `INSERT INTO lessons (submission_id, course_slug, title, position, is_free, video_file_id, video_embed, published_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       -- The title is not touched: staff write it in three languages on the course screen.
       ON CONFLICT (submission_id) DO UPDATE SET position = excluded.position,
         is_free = excluded.is_free, video_file_id = excluded.video_file_id, video_embed = excluded.video_embed,
         sample_video = NULL, live = true, published_at = now(), published_by = excluded.published_by`,
      [submission.id, submission.course_slug, submission.title, position, body.isFree === true, video.file?.id ?? null, video.embed ?? null, user.id],
    )
  }

  /** Production files: staff, or the instructor who owns the lesson. */
  async function productionFile({ user, params, req, res }) {
    const [file] = await db.query('SELECT * FROM files WHERE id = $1', [params[0]])
    if (!file) throw missing()
    await visibleSubmission(user, file.submission_id)
    sendFile(req, res, { file, storage })
  }

  // ------------------------------------------------------------ published

  /** The lesson, if it is live and this visitor may open it. */
  async function openLesson(user, id) {
    const [lesson] = await db.query(
      `SELECT l.*, c.title_my AS course_my, c.title_en AS course_en, c.title_ko AS course_ko, ${ON_SALE} AS on_sale,
              ${HAS_COURSE('l.course_slug', '$2')} AS enrolled,
              s.instructor_id
       FROM lessons l JOIN courses c ON c.slug = l.course_slug
       LEFT JOIN teachers t ON t.id = c.teacher_id LEFT JOIN submissions s ON s.id = l.submission_id
       WHERE l.id = $1 AND l.live`,
      [id, user?.id ?? null],
    )
    if (!lesson) throw missing()
    const allowed = (lesson.is_free && lesson.on_sale) || lesson.enrolled || isStaff(user) || lesson.instructor_id === user?.id
    // The course page is public, so this tells nothing new, and it says what to do.
    if (!allowed) throw lesson.on_sale ? new Problem(403, 'course_needed', { course: lesson.course_slug }) : missing()
    return lesson
  }

  const openMaterials = (submissionId) =>
    db.query(
      `SELECT DISTINCT ON (m.kind) m.id, m.kind, m.lang, m.content, m.pdf_file_id FROM materials m
       WHERE m.submission_id = $1 AND ${OPEN_MATERIAL} ORDER BY m.kind, m.version DESC`,
      [submissionId],
    )

  async function courseLessons({ user, params }) {
    return {
      lessons: await db.query(
        // Only for people who have the course. Everyone else reads the course page.
        `SELECT l.id, l.title, l.title_my, l.title_ko FROM lessons l
         WHERE l.course_slug = $1 AND l.live
           AND ($2 OR ${HAS_COURSE('l.course_slug', '$3')})
         ORDER BY l.position, l.published_at, l.id`,
        [params[0], isStaff(user), user.id],
      ),
    }
  }

  async function showLesson({ user, params }) {
    const lesson = await openLesson(user, params[0])
    const materials = await openMaterials(lesson.submission_id)
    const [best] = user
      ? await db.query('SELECT score, total FROM quiz_attempts WHERE user_id = $1 AND lesson_id = $2 ORDER BY score::real / total DESC LIMIT 1', [user.id, lesson.id])
      : []
    return {
      lesson: {
        id: lesson.id,
        title: lesson.title,
        course_slug: lesson.course_slug,
        title_my: lesson.title_my,
        title_ko: lesson.title_ko,
        course: { title_my: lesson.course_my, title_en: lesson.course_en, title_ko: lesson.course_ko },
        video_embed: lesson.video_embed,
        sample_video: lesson.sample_video,
        has_file: Boolean(lesson.video_file_id),
        is_free: lesson.is_free,
        minutes: lesson.minutes,
        book_page: lesson.book_page,
        owned: lesson.enrolled,
      },
      ...(await learning.around(user, lesson)),
      materials: materials.map(({ kind, lang, content, pdf_file_id }) => ({
        kind,
        lang,
        content: forStudent(kind, content),
        pdf: Boolean(pdf_file_id) && kind !== 'quiz',
      })),
      best: best ?? null,
    }
  }

  async function lessonVideo({ user, params, req, res }) {
    const lesson = await openLesson(user, params[0])
    const [file] = await db.query('SELECT * FROM files WHERE id = $1', [lesson.video_file_id])
    if (!file) throw missing()
    sendFile(req, res, { file, storage })
  }

  async function lessonPdf({ user, params, req, res }) {
    const lesson = await openLesson(user, params[0])
    // The quiz PDF contains the answers, so only staff can open it, from the lesson's work page.
    const material = (await openMaterials(lesson.submission_id)).find((item) => item.kind === params[1] && item.kind !== 'quiz')
    const [file] = await db.query('SELECT * FROM files WHERE id = $1', [material?.pdf_file_id ?? null])
    if (!file) throw missing()
    sendFile(req, res, { file, storage, download: true })
  }

  async function answerQuiz({ user, params, body }) {
    const lesson = await openLesson(user, params[0])
    const quiz = (await openMaterials(lesson.submission_id)).find((item) => item.kind === 'quiz')
    if (!quiz) throw missing()
    const { questions } = quiz.content
    const answers = body.answers
    if (!Array.isArray(answers) || answers.length !== questions.length || !answers.every((a) => [0, 1, 2, 3].includes(a))) {
      throw new Problem(400, 'answer_all')
    }
    const score = questions.filter((item, i) => item.answer === answers[i]).length
    if (user) {
      await db.query(
        'INSERT INTO quiz_attempts (user_id, lesson_id, material_id, answers, score, total) VALUES ($1, $2, $3, $4, $5, $6)',
        [user.id, lesson.id, quiz.id, JSON.stringify(answers), score, questions.length],
      )
    }
    return {
      score,
      total: questions.length,
      results: questions.map(({ answer, explanation }) => ({ answer, explanation })),
    }
  }

  // --------------------------------------------------------------- routes

  const anyone = null
  const signedIn = ['student', 'instructor', 'staff', 'admin']
  const makers = ['instructor', 'staff', 'admin']
  const id = '([0-9a-f-]{36})'
  const kind = `(${KINDS.join('|')})`

  const exams = createExams({ db, audit })
  const learning = createLearning({ db, audit, openLesson, closeLate: exams.closeLate, payments })

  const routes = [
    ['GET', '/me', anyone, me],
    ['POST', '/login', anyone, login],
    ['POST', '/sample-student', anyone, sampleStudent],
    ['POST', '/register', anyone, register],
    ['POST', '/logout', anyone, logout],
    ['POST', '/password', signedIn, changePassword],
    ['GET', '/invites/([\\w-]{43})', anyone, showInvite],
    ['POST', '/invites/([\\w-]{43})', anyone, acceptInvite],

    ['GET', '/people', STAFF, people],
    // Sent as a body, because an address with a phone number would stay in logs.
    ['POST', '/people/search', STAFF, people],
    ['POST', '/people', STAFF, invitePerson],
    ['POST', `/people/${id}/reset`, STAFF, resetPerson],
    ['POST', `/people/${id}/active`, ['admin'], setActive],
    ['POST', `/people/${id}/courses`, STAFF, enrol],
    ['POST', `/people/${id}/materials`, STAFF, setMaterials],

    ['POST', '/applications', anyone, apply],
    ['GET', '/applications', STAFF, applications],
    ['POST', `/applications/${id}/review`, STAFF, reviewApplication],

    ['GET', '/submissions', makers, submissions],
    ['GET', `/submissions/${id}`, makers, showSubmission],
    ['POST', `/submissions/${id}`, makers, reviseSubmission],
    ['PUT', `/submissions/${id}/video`, makers, uploadVideo],
    ['POST', `/submissions/${id}/move`, makers, move],
    ['POST', `/submissions/${id}/materials/${kind}`, STAFF, writeMaterial],
    ['POST', `/submissions/${id}/materials/${kind}/generate`, STAFF, generate],
    ['POST', `/materials/${id}/review`, STAFF, reviewMaterial],
    ['POST', `/materials/${id}/pdf`, STAFF, makePdf],
    ['GET', `/files/${id}`, makers, productionFile],

    ['GET', '/courses/([a-z0-9-]{1,80})/lessons', signedIn, courseLessons],
    ['GET', `/lessons/${id}`, anyone, showLesson],
    ['GET', `/lessons/${id}/video`, anyone, lessonVideo],
    ['GET', `/lessons/${id}/pdf/${kind}`, anyone, lessonPdf],
    ['POST', `/lessons/${id}/quiz`, anyone, answerQuiz],

    ...learning.routes,
    ...exams.routes,
    ...createQuestions({ db, audit, openLesson }),
    ...createBooks({ db, storage, printPdf, audit }),
    ...createCatalogue({ db, audit }),
  ].map(([method, path, roles, run]) => ({ method, roles, run, pattern: new RegExp(`^/api${path}$`) }))

  return async function handle(req, res) {
    res.setHeader('X-Content-Type-Options', 'nosniff')
    try {
      const path = req.url.split('?')[0]
      const method = req.method === 'HEAD' ? 'GET' : req.method
      const route = routes.find((item) => item.method === method && item.pattern.test(path))
      if (!route) throw missing()
      if (method !== 'GET') requireSameOrigin(req)
      const { user, session } = await currentUser(req)
      if (route.roles && !user) throw new Problem(401, 'login_needed')
      if (route.roles && !route.roles.includes(user.role)) throw new Problem(403, 'not_allowed')
      const params = route.pattern.exec(path).slice(1)
      if (params[0]?.length === 36 && !UUID.test(params[0])) throw missing()
      const body = method === 'POST' ? await readJson(req) : undefined
      const result = await route.run({ req, res, user, session, params, body })
      if (result !== undefined) sendJson(res, 200, result)
    } catch (error) {
      fail(req, res, error)
    }
  }
}

function fail(req, res, error) {
  if (res.headersSent) return res.destroy()
  // Two people saved the same thing at the same moment.
  const problem = error.code === '23505' ? new Problem(409, 'already_done') : error
  if (!(problem instanceof Problem)) {
    console.error(req.method, req.url.replace(/invites\/[\w-]+/, 'invites/…'), error)
    return sendJson(res, 500, { error: { code: 'server_error' } })
  }
  // The rest of a refused upload is not read, so the connection cannot be reused.
  if (req.method === 'PUT') res.setHeader('Connection', 'close')
  sendJson(res, problem.status, { error: { code: problem.code, ...problem.detail } })
}
