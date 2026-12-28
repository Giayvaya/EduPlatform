import assert from 'node:assert/strict'
import { readJson } from '../server/http.js'
import { after, before, test } from 'node:test'
import { migrate } from '../server/db/index.js'
import { checkPassword, hashPassword } from '../server/passwords.js'
import { meantEmail, normaliseEmail, normalisePhone, passwordProblem } from '../server/rules.js'
import { ageOf } from '../server/shapes.js'
import { makeEmail, makePassword, makePhone, startTestApp } from './helpers.js'

let app, admin
before(async () => {
  app = await startTestApp()
  admin = await app.admin()
})
after(() => app.close())

test('running the SQL files again changes nothing', async () => {
  assert.deepEqual(await migrate(app.db), [])
})

test('phone numbers: every way of writing one number is the same account', () => {
  for (const text of ['09 123 456 789', '959123456789', '+959123456789', '00959123456789', '၀၉၁၂၃၄၅၆၇၈၉', '09-123-456-789']) {
    assert.equal(normalisePhone(text), '+959123456789')
  }
  for (const text of ['', null, 'abc', '12', '+0123456789']) assert.equal(normalisePhone(text), null)
})

test('passwords: hashed with a new salt each time, and weak ones refused', async () => {
  const password = makePassword()
  const [a, b] = await Promise.all([hashPassword(password), hashPassword(password)])
  assert.notEqual(a, b)
  assert.ok(await checkPassword(password, a))
  assert.ok(!(await checkPassword(`${password}x`, a)))
  const problem = (text) => passwordProblem(text, 'kyaw.zin@example.com', '+959123456789')
  assert.equal(problem('short'), 'password_short')
  assert.equal(problem('123456'), 'password_short')
  assert.equal(problem('09123456789'), 'password_phone')
  for (const text of ['kyaw.zin@example.com', 'Kyaw.Zin1990', '123kyaw.zin!']) assert.equal(problem(text), 'password_email')
  for (const text of [password, 'kyaw.zin likes tea', '1234567', '1111111', 'Password123']) assert.equal(problem(text), null)
  assert.equal(passwordProblem('09123456789', 'a@example.com', null), null, 'no phone number was given')
})

test('email addresses: one spelling for one address, and what cannot get mail is refused', () => {
  assert.equal(normaliseEmail(' Kyaw.Zin+1@Example.COM '), 'kyaw.zin+1@example.com')
  for (const text of ['', null, 'kyaw', 'kyaw@', '@example.com', 'a b@example.com', 'a@b', 'a@@example.com', 'a..b@example.com', 'a@-example.com', 'a@example.com\nBcc: b@example.com', 'a@phone.invalid', `${'a'.repeat(65)}@example.com`, `a@${'a'.repeat(60)}.${'b.'.repeat(120)}com`]) {
    assert.equal(normaliseEmail(text), null, String(text))
  }
})

test('email addresses: a usual slip is noticed, and nothing else', () => {
  assert.equal(meantEmail(' Kyaw@Gmial.com '), 'kyaw@gmail.com')
  for (const text of ['kyaw@gmail.com', 'kyaw@example.com', 'kyaw', '', 'a@b@gmial.com', 'kyaw@constructor']) assert.equal(meantEmail(text), null)
})

test('age: full years, and only for days that exist', () => {
  const today = new Date('2026-12-28T10:00:00Z')
  assert.deepEqual(['2008-12-28', '2008-12-29', '2000-02-29'].map((day) => ageOf(day, today)), [18, 17, 26])
  for (const text of ['2001-02-29', '2000-13-01', '2000-1-1', '', undefined, 20000101]) assert.equal(ageOf(text, today), null)
})

test('no password or session token is readable anywhere in the database', async () => {
  const person = await app.member(admin, 'instructor')
  const token = person.cookie().split('=')[1]
  const tables = await app.db.query(`SELECT table_name AS name FROM information_schema.tables WHERE table_schema = 'public'`)
  assert.ok(tables.length > 10)
  for (const { name } of tables) {
    const dump = JSON.stringify(await app.db.query(`SELECT * FROM "${name}"`), (_k, v) => (typeof v === 'bigint' ? String(v) : v))
    assert.ok(!dump.includes(person.password), `password found in ${name}`)
    assert.ok(!dump.includes(token), `session token found in ${name}`)
  }
  const attempts = JSON.stringify(await app.db.query('SELECT login_key, address_key FROM login_attempts'))
  assert.ok(!attempts.includes(person.email))
})

test('the session cookie cannot be read by scripts', async () => {
  const visitor = app.visitor()
  const reply = await visitor.post('/login', { email: admin.email, password: admin.password })
  assert.equal(reply.status, 200)
  assert.match(reply.headers.get('set-cookie'), /HttpOnly; SameSite=Lax/)
  assert.ok(!JSON.stringify(reply.data).includes('hash'))
})

test('sign-in: same answer for a wrong password and an unknown address', async () => {
  const wrong = await app.visitor().post('/login', { email: admin.email, password: makePassword() })
  const unknown = await app.visitor().post('/login', { email: makeEmail(), password: makePassword() })
  assert.deepEqual([wrong.status, wrong.data], [unknown.status, unknown.data])
})

test('sign-in: the sixth guess is refused, even with the right password', async () => {
  const person = await app.member(admin, 'instructor')
  const guesses = await Promise.all(
    Array.from({ length: 5 }, () => app.visitor().post('/login', { email: person.email, password: makePassword() })),
  )
  assert.ok(guesses.every((reply) => reply.status === 401))
  assert.equal((await app.visitor().post('/login', { email: person.email, password: person.password })).status, 429)
})

test('sign-in: many addresses tried from one address are refused', async () => {
  app.setAddress('10.9.9.9')
  const replies = await Promise.all(
    Array.from({ length: 124 }, () => app.visitor().post('/login', { email: makeEmail(), password: 'x' })),
  )
  app.setAddress('10.0.0.1')
  assert.ok(replies.filter((reply) => reply.status === 429).length >= 4)
  const refused = await app.visitor().post('/login', { email: admin.email, password: admin.password })
  assert.equal(refused.status, 200, 'other addresses are not affected')
})

test('a whole class can sign in at the same moment from one address', async () => {
  const people = await Promise.all(Array.from({ length: 8 }, () => app.member(admin, 'student', { courseSlug: 'korean-basics' })))
  app.setAddress('10.8.8.8')
  // Every sign-in counts as a wrong one until its password is checked.
  const replies = await Promise.all(Array.from({ length: 40 }, (_, i) => app.visitor().post('/login', { email: people[i % 8].email, password: people[i % 8].password })))
  app.setAddress('10.0.0.1')
  assert.deepEqual([...new Set(replies.map((reply) => reply.status))], [200])
})

test('staff find an account by a part of its name, address or number, also an old one', async () => {
  const person = await app.member(admin, 'student', { courseSlug: 'korean-basics' })
  const find = async (text) => (await admin.post('/people/search', { text })).data.people.map((item) => item.email)
  const phone = makePhone()
  assert.equal((await person.post('/account', { name: 'Test student', phone })).status, 200)
  const local = `0${phone.slice(3)}`
  const burmese = local.replace(/\d/g, (digit) => '၀၁၂၃၄၅၆၇၈၉'[digit])
  for (const text of [phone, local, local.slice(2), burmese, person.email, person.email.slice(2, 9).toUpperCase(), 'TEST STUD']) {
    assert.ok((await find(text)).includes(person.email), text)
  }
  assert.deepEqual(await find('no such person'), [])
  assert.equal((await person.post('/people/search', { text: 'Test' })).status, 403)
})

test('an invite works once, also when used twice at the same moment', async () => {
  const { token } = await app.invite(admin, 'staff')
  const use = () => app.visitor().post(`/invites/${token}`, { password: makePassword() })
  const codes = (await Promise.all([use(), use()])).map((reply) => reply.status).sort()
  assert.deepEqual(codes, [200, 410])
  assert.equal((await app.visitor().get(`/invites/${token}`)).status, 410)
})

test('an expired invite is refused', async () => {
  const { token, email } = await app.invite(admin, 'staff')
  await app.db.query(`UPDATE invites SET expires_at = now() - interval '1 second' WHERE email = $1`, [email])
  assert.equal((await app.visitor().post(`/invites/${token}`, { password: makePassword() })).status, 410)
})

test('an instructor must accept the content terms', async () => {
  const { token } = await app.invite(admin, 'instructor')
  const reply = await app.visitor().post(`/invites/${token}`, { password: makePassword() })
  assert.equal(reply.code, 'terms_needed')
  await app.join(token)
  const [row] = await app.db.query('SELECT terms_version FROM instructors ORDER BY terms_agreed_at DESC LIMIT 1')
  assert.ok(row.terms_version)
})

test('a new password ends the other sessions', async () => {
  const person = await app.member(admin, 'instructor')
  const other = app.visitor()
  await other.post('/login', { email: person.email, password: person.password })
  assert.equal((await person.post('/password', { current: 'wrong', next: makePassword() })).code, 'password_current')
  assert.equal((await person.post('/password', { current: person.password, next: makePassword() })).status, 200)
  assert.equal((await other.get('/me')).data.user, null)
  assert.ok((await person.get('/me')).data.user)
})

test('a reset link replaces the password and ends sessions', async () => {
  const person = await app.member(admin, 'instructor')
  const { people } = (await admin.get('/people')).data
  const { id } = people.find((item) => item.email === person.email)
  const { token } = (await admin.post(`/people/${id}/reset`)).data
  const renewed = await app.join(token)
  assert.equal((await person.get('/me')).data.user, null)
  assert.equal((await app.visitor().post('/login', { email: person.email, password: person.password })).status, 401)
  assert.equal((await app.visitor().post('/login', { email: person.email, password: renewed.password })).status, 200)
})

test('disabling an account signs it out and blocks it', async () => {
  const person = await app.member(admin, 'instructor')
  const { people } = (await admin.get('/people')).data
  const { id } = people.find((item) => item.email === person.email)
  const { token } = (await admin.post(`/people/${id}/reset`)).data
  assert.equal((await admin.post(`/people/${id}/active`, { active: false })).status, 200)
  assert.equal((await person.get('/me')).data.user, null)
  assert.equal((await app.visitor().post('/login', { email: person.email, password: person.password })).status, 401)
  assert.equal((await app.visitor().get(`/invites/${token}`)).status, 410, 'old reset links stop working')
})

test('staff cannot take over admins or other staff, or invite staff', async () => {
  const [staff, colleague] = [await app.member(admin, 'staff'), await app.member(admin, 'staff')]
  const { people } = (await staff.get('/people')).data
  assert.ok(!JSON.stringify(people).includes('scrypt'))
  for (const email of [admin.email, colleague.email, staff.email]) {
    const { id } = people.find((item) => item.email === email)
    assert.equal((await staff.post(`/people/${id}/reset`)).status, 403)
    assert.equal((await staff.post(`/people/${id}/active`, { active: false })).status, 403)
  }
  assert.equal((await staff.post('/people', { role: 'staff', name: 'x', email: makeEmail() })).status, 400)
  assert.equal((await admin.post('/people', { role: 'admin', name: 'x', email: makeEmail() })).status, 400)
})

test('requests from another website are refused', async () => {
  for (const Origin of ['https://example.com', 'null']) {
    assert.equal((await admin.post('/logout', {}, { Origin })).code, 'wrong_origin')
  }
  assert.ok((await admin.get('/me')).data.user)
})

test('each role is refused what it may not open', async () => {
  const student = await app.member(admin, 'student', { courseSlug: 'korean-basics' })
  const instructor = await app.member(admin, 'instructor')
  for (const url of ['/people', '/applications']) {
    assert.equal((await app.visitor().get(url)).status, 401)
    assert.equal((await student.get(url)).status, 403)
    assert.equal((await instructor.get(url)).status, 403)
  }
  assert.equal((await app.visitor().get('/submissions')).status, 401)
  assert.equal((await student.get('/submissions')).status, 403)
  assert.equal((await instructor.post('/submissions', {})).status, 404, 'teachers send nothing on the site')
})

test('recruitment is closed to the public unless switched on', async () => {
  const form = { name: 'Applicant', email: makeEmail(), phone: makePhone(), exam: 'korean', experience: 'Taught for two years' }
  assert.equal((await app.visitor().post('/applications', form)).code, 'recruiting_closed')
  assert.equal((await admin.post('/applications', form)).status, 200)
  assert.equal((await admin.post('/applications', { ...form, email: 'x' })).code, 'email_wrong')
  assert.equal((await admin.post('/applications', { ...form, email: makeEmail(), sampleUrl: 'javascript:alert(1)' })).code, 'link_https')
})

test('unknown addresses, broken text and oversized text are refused politely', async () => {
  assert.equal((await admin.get('/nothing')).status, 404)
  assert.equal((await admin.post('/people/not-an-id/reset')).status, 404)
  assert.equal((await admin.send('POST', '/login', Buffer.from('{'), { 'Content-Type': 'application/json' })).status, 400)
  assert.equal((await admin.post('/login', { email: 'x'.repeat(1024 * 1024 + 10) })).status, 413)
})

test('a phone number typed as "+95 09…" is the same account', () => {
  assert.equal(normalisePhone('+95 09 123 456 789'), '+959123456789')
  assert.equal(normalisePhone('+95 09 123 456 789'), normalisePhone('09 123 456 789'))
})

test('text the database cannot store is cleaned, not answered with a server error', async () => {
  const admin = await app.admin()
  const email = makeEmail()
  const reply = await admin.post('/applications', { name: 'A\0B', email, phone: makePhone(), exam: 'ged', experience: 'ok \ud83d' })
  assert.equal(reply.status, 200)
  const { applications } = (await admin.get('/applications')).data
  assert.equal(applications.find((item) => item.email === email).name, 'AB')
})

test('a broken body that Vercel has already read is the sender\'s mistake', async () => {
  const req = { headers: { 'content-type': 'application/json' }, get body() { throw new Error('Invalid JSON') } }
  await assert.rejects(readJson(req), { status: 400, code: 'bad_request' })
})

const newStudent = (extra) => ({
  name: 'New Student', email: makeEmail(), password: makePassword(), birthDate: '2000-05-17', acceptTerms: true, acceptPrivacy: true, ...extra,
})

/** Both steps: the form, then the code from the letter. */
async function registered(form = newStudent(), person = app.visitor()) {
  const asked = await person.post('/register', form)
  assert.equal(asked.status, 200, asked.code)
  const reply = await person.post('/register/confirm', { id: asked.data.id, code: app.codeFor(form.email) })
  assert.equal(reply.status, 200, reply.code)
  return Object.assign(person, { ...form, reply })
}
const wrongCode = (email) => String((Number(app.codeFor(email)) + 1) % 10 ** 6).padStart(6, '0')
const lettersTo = (email) => app.mails.filter((mail) => mail.to === email).length
/** As if the last letter was sent this long ago. */
const later = (id, minutes) =>
  app.db.query(
    `UPDATE email_codes SET created_at = created_at - make_interval(mins => $2), sent_at = sent_at - make_interval(mins => $2), expires_at = expires_at - make_interval(mins => $2) WHERE id = $1`,
    [id, minutes],
  )

test('register: the account is made only by the code from the letter, and it can sign in again later', async () => {
  const form = newStudent({ role: 'admin', courseSlug: 'korean-basics', phone: '09 123 456 789', email: `Big.${makeEmail()}` })
  const email = form.email.toLowerCase()
  const person = app.visitor()
  const asked = await person.post('/register', form)
  assert.deepEqual([asked.status, asked.data.seconds, asked.data.minutes], [200, 60, 10])
  assert.equal(asked.headers.get('set-cookie'), null, 'nobody is signed in before the code')
  assert.equal((await person.get('/me')).data.user, null)
  assert.deepEqual(await app.db.query('SELECT 1 FROM users WHERE email = $1', [email]), [])
  const waiting = JSON.stringify(await app.db.query('SELECT * FROM email_codes WHERE email = $1', [email]))
  assert.ok(!waiting.includes(form.password) && !waiting.includes(app.codeFor(email)), 'neither the password nor the code is readable')

  const wrong = await person.post('/register/confirm', { id: asked.data.id, code: wrongCode(email) })
  assert.deepEqual([wrong.status, wrong.code], [400, 'code_wrong'])
  const typed = [...app.codeFor(email)].map((digit) => '၀၁၂၃၄၅၆၇၈၉'[digit]).join('').replace(/^.../, '$& ')
  const reply = await person.post('/register/confirm', { id: asked.data.id, code: typed })
  assert.equal(reply.status, 200, 'Burmese digits and a space are fine')
  assert.deepEqual(reply.data.user, (await person.get('/me')).data.user)
  assert.equal(reply.data.user.role, 'student', 'nobody chooses a higher role')
  assert.match(reply.headers.get('set-cookie'), /HttpOnly; SameSite=Lax/)
  assert.deepEqual((await person.get('/learn')).data.courses, [], 'nobody gives themselves a course')
  assert.deepEqual((await person.get('/account')).data, { email, name: 'New Student', phone: '+959123456789', birthDate: '2000-05-17' })
  assert.equal((await app.visitor().post('/register/confirm', { id: asked.data.id, code: app.codeFor(email) })).code, 'code_expired', 'a code works once')

  await person.post('/logout')
  assert.equal((await person.get('/me')).data.user, null)
  assert.equal((await person.post('/login', { email: ` ${email.toUpperCase()} `, password: form.password })).status, 200)
  const [row] = await app.db.query('SELECT * FROM users WHERE email = $1', [email])
  assert.ok(row.privacy_version && row.privacy_agreed_at && !row.guardian_agreed)
  const [{ details }] = await app.db.query('SELECT details FROM email_codes WHERE email = $1', [email])
  assert.equal(details, null, 'what was typed is not kept twice')
})

test('register: the letter is in the language of the page, and holds nothing that was typed', async () => {
  for (const [lang, word] of [['my', 'ကုဒ်'], ['ko', '인증번호'], ['en', 'code'], ['xx', 'code']]) {
    const form = newStudent({ lang, name: 'http://bad.example' })
    await app.visitor().post('/register', form)
    const mail = app.mails.at(-1)
    assert.equal(mail.to, form.email)
    assert.match(mail.subject, new RegExp(`^\\d{6} - MiriStudy .*${word}`))
    for (const part of [mail.text, mail.html]) assert.ok(part.includes(app.codeFor(form.email)) && !part.includes('bad.example'))
  }
})

test('register: what is missing or weak is refused by name, and no letter is sent', async () => {
  const child = `${new Date().getUTCFullYear() - 12}-01-01`
  const cases = [
    [{ name: '  ' }, 'field_missing'],
    [{ name: 'x'.repeat(81) }, 'text_long'],
    [{ email: 'kyaw' }, 'email_wrong'],
    [{ phone: '12' }, 'phone_wrong'],
    [{ password: 'short' }, 'password_short'],
    [{ phone: '09123456789', password: '09123456789' }, 'password_phone'],
    [{ email: 'kyawzin@example.com', password: 'kyawzin1990' }, 'password_email'],
    [{ birthDate: '' }, 'birth_wrong'],
    [{ birthDate: '2001-02-29' }, 'birth_wrong'],
    [{ birthDate: `${new Date().getUTCFullYear()}-01-01` }, 'birth_wrong'],
    [{ birthDate: '1890-01-01' }, 'birth_wrong'],
    [{ acceptTerms: 'yes' }, 'terms_needed'],
    [{ acceptPrivacy: undefined }, 'terms_needed'],
    [{ birthDate: child }, 'guardian_needed'],
  ]
  const before = app.mails.length
  for (const [change, code] of cases) {
    const reply = await app.visitor().post('/register', newStudent(change))
    assert.deepEqual([reply.status, reply.code], [400, code])
  }
  assert.equal((await app.visitor().post('/register', newStudent(), { Origin: 'https://example.com' })).code, 'wrong_origin')
  assert.equal(app.mails.length, before)

  const { email } = await registered(newStudent({ birthDate: child, guardian: true }))
  const [row] = await app.db.query('SELECT guardian_agreed FROM users WHERE email = $1', [email])
  assert.equal(row.guardian_agreed, true)
})

test('register: one address is one account, also at the same moment', async () => {
  const email = makeEmail()
  const asked = []
  for (const spelling of [email, email.toUpperCase(), ` ${email}`]) {
    const { data } = await app.visitor().post('/register', newStudent({ email: spelling }))
    asked.push({ id: data.id, code: app.codeFor(email) })
  }
  // Every one of them has a right code, and one is even used twice.
  const replies = await Promise.all([...asked, asked[0]].map((body) => app.visitor().post('/register/confirm', body)))
  assert.equal(replies.filter((reply) => reply.status === 200).length, 1)
  assert.ok(replies.every((reply) => reply.status === 200 || ['email_taken', 'code_expired'].includes(reply.code)))
  assert.equal((await app.db.query('SELECT 1 FROM users WHERE email = $1', [email])).length, 1)

  const before = app.mails.length
  assert.equal((await app.visitor().post('/register', newStudent({ email: admin.email }))).code, 'email_taken')
  assert.equal(app.mails.length, before)
  assert.equal((await app.visitor().post('/login', { email: admin.email, password: admin.password })).status, 200)
})

test('codes: after five wrong ones the right one is refused too, also when they come at once', async () => {
  const form = newStudent()
  const { data } = await app.visitor().post('/register', form)
  const guess = () => app.visitor().post('/register/confirm', { id: data.id, code: wrongCode(form.email) })
  const replies = await Promise.all(Array.from({ length: 8 }, guess))
  assert.equal(replies.filter((reply) => reply.code === 'code_wrong').length, 4)
  assert.equal(replies.filter((reply) => reply.code === 'code_expired').length, 4)
  assert.equal((await app.visitor().post('/register/confirm', { id: data.id, code: app.codeFor(form.email) })).code, 'code_expired')
  for (const code of ['', '12345', null, { a: 1 }]) {
    assert.equal((await app.visitor().post('/register/confirm', { id: data.id, code })).code, 'code_wrong')
  }
  for (const id of ['x', undefined, '00000000-0000-4000-8000-000000000000']) {
    assert.equal((await app.visitor().post('/register/confirm', { id, code: '123456' })).code, 'code_expired')
  }
})

test('codes: a new one can be asked for after a minute, and only the newest works', async () => {
  const form = newStudent()
  const { data } = await app.visitor().post('/register', form)
  const first = app.codeFor(form.email)
  const again = () => app.visitor().post('/codes/resend', { id: data.id })
  assert.equal((await again()).code, 'code_wait')
  await later(data.id, 11)
  assert.equal((await app.visitor().post('/register/confirm', { id: data.id, code: first })).code, 'code_expired', 'ten minutes are over')
  const replies = await Promise.all([again(), again()])
  assert.deepEqual(replies.map((reply) => reply.status).sort(), [200, 429])
  assert.equal(lettersTo(form.email), 2)
  if (first !== app.codeFor(form.email)) assert.equal((await app.visitor().post('/register/confirm', { id: data.id, code: first })).code, 'code_wrong')
  assert.equal((await app.visitor().post('/register/confirm', { id: data.id, code: app.codeFor(form.email) })).status, 200)
  assert.equal((await again()).code, 'code_restart', 'a used request gets no more letters')

  const slow = newStudent()
  const { data: old } = await app.visitor().post('/register', slow)
  await later(old.id, 61)
  assert.equal((await app.visitor().post('/codes/resend', { id: old.id })).code, 'code_restart')
  await app.visitor().post('/register', newStudent())
  const [{ details }] = await app.db.query('SELECT details FROM email_codes WHERE id = $1', [old.id])
  assert.equal(details, null, 'what was typed is forgotten after an hour')
})

test('codes: nobody can fill the mailbox of someone else', async () => {
  const email = makeEmail()
  const replies = await Promise.all(Array.from({ length: 7 }, () => app.visitor().post('/register', newStudent({ email }))))
  assert.ok(lettersTo(email) <= 5)
  assert.ok(replies.filter((reply) => reply.code === 'too_many_codes').length >= 2)
  assert.equal((await app.visitor().post('/password/forgot', { email })).code, replies.length - lettersTo(email) ? 'too_many_codes' : undefined)
})

test('register: a letter that cannot be sent is told, and leaves nothing behind', async () => {
  const broken = await startTestApp({ sendMail: async () => { throw new Error('mail service is down') } })
  const { error } = console
  console.error = () => {}
  try {
    const form = newStudent()
    const reply = await broken.visitor().post('/register', form)
    assert.deepEqual([reply.status, reply.code], [502, 'mail_failed'])
    assert.deepEqual(await broken.db.query('SELECT 1 FROM email_codes'), [])
    // Here a failure would tell who has an account.
    const { email } = await broken.admin()
    const [known, unknown] = [await broken.visitor().post('/password/forgot', { email }), await broken.visitor().post('/password/forgot', { email: form.email })]
    assert.deepEqual([known.status, unknown.status], [200, 200])
  } finally {
    console.error = error
    await broken.close()
  }
})

test('register: nobody can take an address that staff have invited', async () => {
  const early = newStudent()
  const { data } = await app.visitor().post('/register', early)
  const invited = await app.invite(admin, 'instructor')
  assert.equal((await app.visitor().post('/register', newStudent({ email: invited.email }))).code, 'invite_waiting')
  await app.join(invited.token)
  await admin.post('/people', { role: 'instructor', name: 'x', email: early.email })
  assert.equal((await app.visitor().post('/register/confirm', { id: data.id, code: app.codeFor(early.email) })).code, 'invite_waiting', 'also when the link came after the form')
})

test('register: too many from one address are refused, and signing in still works', async () => {
  app.setAddress('10.8.8.9')
  const replies = []
  for (let turn = 0; turn < 42; turn++) replies.push((await app.visitor().post('/register', newStudent({ email: admin.email }))).status)
  const login = await app.visitor().post('/login', { email: admin.email, password: admin.password })
  app.setAddress('10.0.0.2')
  assert.deepEqual([...new Set(replies.slice(0, 40))], [409])
  assert.deepEqual(replies.slice(40), [429, 429])
  assert.equal(login.status, 200)
  assert.equal((await app.visitor().post('/register', newStudent())).status, 200, 'other addresses are not affected')
})

test('forgotten password: the same answer with and without an account, and a letter only for the account', async () => {
  const person = await app.member(admin, 'instructor')
  const nobody = makeEmail()
  const known = await app.visitor().post('/password/forgot', { email: person.email })
  const unknown = await app.visitor().post('/password/forgot', { email: nobody })
  const without = ({ status, data }) => [status, { ...data, id: typeof data.id }]
  assert.deepEqual(without(known), without(unknown))
  assert.deepEqual([lettersTo(person.email), lettersTo(nobody)], [1, 0])
  const guess = (reply) => app.visitor().post('/password/reset', { id: reply.data.id, code: '000000', password: makePassword() })
  if (app.codeFor(person.email) !== '000000') assert.deepEqual((await guess(known)).data, (await guess(unknown)).data)
  assert.equal((await app.visitor().post('/password/forgot', { email: 'kyaw' })).code, 'email_wrong')

  await app.db.query('UPDATE users SET active = false WHERE email = $1', [person.email])
  await app.visitor().post('/password/forgot', { email: person.email })
  assert.equal(lettersTo(person.email), 1, 'a closed account gets no code')
})

test('forgotten password: it answers no faster for an address without an account', async () => {
  const slow = await startTestApp({ answerAfter: 300 })
  try {
    const start = Date.now()
    await slow.visitor().post('/password/forgot', { email: makeEmail() })
    assert.ok(Date.now() - start >= 290)
  } finally {
    await slow.close()
  }
})

test('forgotten password: the code replaces it, signs in here and signs out everywhere else', async () => {
  const person = await registered()
  const staffLink = (await admin.post(`/people/${(await person.get('/me')).data.user.id}/reset`)).data.token
  await Promise.all(Array.from({ length: 6 }, () => app.visitor().post('/login', { email: person.email, password: 'wrong' })))
  assert.equal((await app.visitor().post('/login', { email: person.email, password: person.password })).status, 429)

  const window = app.visitor()
  const [first, second] = [await window.post('/password/forgot', { email: person.email }), await window.post('/password/forgot', { email: person.email })]
  const { id } = second.data
  const code = app.codeFor(person.email)
  assert.equal((await window.post('/password/reset', { id, code, password: 'short' })).code, 'password_short')
  assert.equal((await window.post('/password/reset', { id, code, password: person.email })).code, 'password_email')
  assert.equal((await window.post('/register/confirm', { id, code })).code, 'code_expired', 'the code is only for the password')
  const password = makePassword()
  assert.equal((await window.post('/password/reset', { id, code, password })).status, 200)
  assert.ok((await window.get('/me')).data.user)
  assert.equal((await person.get('/me')).data.user, null)
  assert.equal((await app.visitor().post('/login', { email: person.email, password: person.password })).status, 401)
  assert.equal((await app.visitor().post('/login', { email: person.email, password })).status, 200, 'the wrong guesses from before are forgotten')
  assert.equal((await window.post('/password/reset', { id, code, password: makePassword() })).code, 'code_expired')
  assert.equal((await window.post('/password/reset', { id: first.data.id, code, password: makePassword() })).code, 'code_expired', 'older requests end too')
  assert.equal((await app.visitor().get(`/invites/${staffLink}`)).status, 410, 'and so does a link from staff')
})

test('keep me signed in: without it the sign-in ends with the browser, and after a day', async () => {
  const person = await app.member(admin, 'instructor')
  const window = app.visitor()
  const cookieOf = async (remember) => (await window.post('/login', { email: person.email, password: person.password, remember })).headers.get('set-cookie')
  assert.doesNotMatch(await cookieOf(false), /Max-Age/)
  const [{ hours }] = await app.db.query('SELECT extract(epoch FROM max(expires_at) - now())::int / 3600 AS hours FROM sessions WHERE created_at = (SELECT max(created_at) FROM sessions)')
  assert.ok(hours <= 24)
  assert.match(await cookieOf(undefined), /Max-Age=2592000/)
})

test('account: the name and number can be changed, the address and birthday cannot', async () => {
  const person = await registered()
  const change = (body) => person.post('/account', body)
  assert.equal((await change({ name: 'Other Name', phone: '09 111 222 333', email: makeEmail(), birthDate: '1990-01-01' })).status, 200)
  assert.deepEqual((await person.get('/account')).data, { email: person.email, name: 'Other Name', phone: '+959111222333', birthDate: '2000-05-17' })
  assert.equal((await person.get('/me')).data.user.name, 'Other Name')
  assert.equal((await change({ name: 'Other Name', phone: '12' })).code, 'phone_wrong')
  assert.equal((await change({ name: ' ' })).code, 'field_missing')
  assert.equal((await change({ name: 'Other Name', phone: '' })).status, 200)
  assert.equal((await person.get('/account')).data.phone, '')
  assert.equal((await app.visitor().get('/account')).status, 401)
  // Two people of one family can share a number.
  const other = await registered()
  for (const one of [person, other]) assert.equal((await one.post('/account', { name: 'A', phone: '09 111 222 333' })).status, 200)
})

test('register: a student who is accepted as a teacher keeps the account', async () => {
  const student = await registered()
  const { user } = student.reply.data
  await admin.post('/applications', { name: 'Teacher Name', email: student.email, phone: makePhone(), exam: 'korean', experience: 'Two years' })
  const { applications } = (await admin.get('/applications')).data
  const { id } = applications.find((item) => item.email === student.email)
  const approved = await admin.post(`/applications/${id}/review`, { status: 'approved' })
  assert.equal(approved.status, 200)
  assert.equal((await student.get('/me')).data.user.role, 'student', 'nothing changes before the link is used')

  const teacher = await app.join(approved.data.invite.token)
  assert.deepEqual((await teacher.get('/me')).data.user, { id: user.id, name: 'Teacher Name', role: 'instructor' })
  assert.equal((await student.get('/me')).data.user, null, 'the old sign-in ends')
  assert.equal((await app.visitor().post('/login', { email: student.email, password: student.password })).status, 401, 'the old password ends')
  assert.equal((await admin.post('/people', { role: 'instructor', name: 'x', email: student.email })).code, 'email_taken')
})

test('register: it can be switched off, and links from staff still work', async () => {
  // Without a mail service it is off too, whatever the setting says.
  for (const [setting, code] of [[{ registering: false }, undefined], [{ sendMail: null }, 'mail_off']]) {
    const closed = await startTestApp(setting)
    try {
      const { registering, mail } = (await closed.visitor().get('/me')).data
      assert.deepEqual([registering, mail], [false, !code])
      assert.equal((await closed.visitor().post('/register', newStudent())).code, 'registration_closed')
      assert.equal((await closed.visitor().post('/register/confirm', {})).code, 'registration_closed')
      assert.equal((await closed.visitor().post('/password/forgot', { email: makeEmail() })).code, code)
      await closed.member(await closed.admin(), 'instructor')
    } finally {
      await closed.close()
    }
  }
})

test('a number in a name is not looked for in every phone number', async () => {
  const name = 'Zeya 7'
  const hash = await hashPassword(makePassword())
  const add = (named, email, phone) =>
    app.db.query("INSERT INTO users (email, phone, display_name, role, password_hash) VALUES ($1, $2, $3, 'student', $4)", [email, phone, named, hash])
  await add(name, makeEmail(), makePhone())
  await add('Somebody', makeEmail(), '+959777777777')
  const { people } = (await admin.post('/people/search', { text: name })).data
  assert.deepEqual(people.map((person) => person.name), [name])
})

test('recruitment: too many applications from one address are refused, but not for staff', async () => {
  const open = await startTestApp({ recruiting: true })
  try {
    const apply = (who) => who.post('/applications', { name: 'A', email: makeEmail(), phone: makePhone(), exam: 'korean', experience: 'x' })
    const visitor = open.visitor()
    for (let i = 0; i < 40; i++) assert.equal((await apply(visitor)).status, 200)
    assert.equal((await apply(visitor)).code, 'too_many_attempts')
    assert.equal((await apply(await open.admin())).status, 200)
  } finally {
    await open.close()
  }
})

test('sign-in and register: something that is not text is refused, not a server error', async () => {
  const odd = { toString: 1 }
  assert.equal((await app.visitor().post('/login', { email: odd, password: odd })).code, 'login_wrong')
  assert.equal((await app.visitor().post('/register', { name: 'A', email: odd, password: odd })).code, 'email_wrong')
  assert.equal((await app.visitor().post('/register', newStudent({ birthDate: odd }))).code, 'birth_wrong')
  assert.equal((await app.visitor().post('/password/reset', { id: odd, code: odd, password: odd })).code, 'code_expired')
})

test('accounts from before the change to email are kept', async () => {
  const { readFile } = await import('node:fs/promises')
  const { PGlite } = await import('@electric-sql/pglite')
  const db = await PGlite.create()
  const run = async (name) => db.exec(await readFile(new URL(`../server/db/migrations/${name}`, import.meta.url), 'utf8'))
  for (const name of ['001_init', '002_register', '003_catalogue', '004_watching', '005_study', '006_book_contents', '007_paid_with', '008_staff_only']) await run(`${name}.sql`)
  await db.query("INSERT INTO users (phone, display_name, role, password_hash) VALUES ('+959123456789', 'Old', 'student', 'scrypt$x')")
  await db.query("INSERT INTO invites (token_hash, purpose, role, phone, display_name, expires_at) VALUES ('t', 'join', 'student', '+959123456780', 'Old', now())")
  await db.query("INSERT INTO applications (name, phone, exam, experience) VALUES ('Old', '+959123456789', 'korean', 'x')")
  await run('009_email.sql')
  const { rows } = await db.query('SELECT email, phone, display_name FROM users UNION ALL SELECT email, phone, display_name FROM invites')
  assert.deepEqual(rows, [
    { email: '959123456789@phone.invalid', phone: '+959123456789', display_name: 'Old' },
    { email: '959123456780@phone.invalid', phone: '+959123456780', display_name: 'Old' },
  ])
  await db.close()
})
