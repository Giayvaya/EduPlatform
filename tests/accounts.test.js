import assert from 'node:assert/strict'
import { readJson } from '../server/http.js'
import { after, before, test } from 'node:test'
import { migrate } from '../server/db/index.js'
import { checkPassword, hashPassword, normalisePhone, passwordProblem } from '../server/passwords.js'
import { makePassword, makePhone, startTestApp } from './helpers.js'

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
  assert.equal(passwordProblem('short', '+959123456789'), 'password_short')
  assert.equal(passwordProblem('Password123', '+959123456789'), 'password_common')
  assert.equal(passwordProblem('09123456789', '+959123456789'), 'password_common')
  assert.equal(passwordProblem(password, '+959123456789'), null)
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
  const attempts = JSON.stringify(await app.db.query('SELECT phone_key, address_key FROM login_attempts'))
  assert.ok(!attempts.includes(person.phone.slice(3)))
})

test('the session cookie cannot be read by scripts', async () => {
  const visitor = app.visitor()
  const reply = await visitor.post('/login', { phone: admin.phone, password: admin.password })
  assert.equal(reply.status, 200)
  assert.match(reply.headers.get('set-cookie'), /HttpOnly; SameSite=Lax/)
  assert.ok(!JSON.stringify(reply.data).includes('hash'))
})

test('sign-in: same answer for a wrong password and an unknown number', async () => {
  const wrong = await app.visitor().post('/login', { phone: admin.phone, password: makePassword() })
  const unknown = await app.visitor().post('/login', { phone: makePhone(), password: makePassword() })
  assert.deepEqual([wrong.status, wrong.data], [unknown.status, unknown.data])
})

test('sign-in: the sixth guess is refused, even with the right password', async () => {
  const person = await app.member(admin, 'instructor')
  const guesses = await Promise.all(
    Array.from({ length: 5 }, () => app.visitor().post('/login', { phone: person.phone, password: makePassword() })),
  )
  assert.ok(guesses.every((reply) => reply.status === 401))
  assert.equal((await app.visitor().post('/login', { phone: person.phone, password: person.password })).status, 429)
})

test('sign-in: many numbers tried from one address are refused', async () => {
  app.setAddress('10.9.9.9')
  const replies = await Promise.all(
    Array.from({ length: 34 }, () => app.visitor().post('/login', { phone: makePhone(), password: 'x' })),
  )
  app.setAddress('10.0.0.1')
  assert.ok(replies.filter((reply) => reply.status === 429).length >= 4)
  const refused = await app.visitor().post('/login', { phone: admin.phone, password: admin.password })
  assert.equal(refused.status, 200, 'other addresses are not affected')
})

test('an invite works once, also when used twice at the same moment', async () => {
  const { token } = await app.invite(admin, 'staff')
  const use = () => app.visitor().post(`/invites/${token}`, { password: makePassword() })
  const codes = (await Promise.all([use(), use()])).map((reply) => reply.status).sort()
  assert.deepEqual(codes, [200, 410])
  assert.equal((await app.visitor().get(`/invites/${token}`)).status, 410)
})

test('an expired invite is refused', async () => {
  const { token, phone } = await app.invite(admin, 'staff')
  await app.db.query(`UPDATE invites SET expires_at = now() - interval '1 second' WHERE phone = $1`, [phone])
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
  await other.post('/login', { phone: person.phone, password: person.password })
  assert.equal((await person.post('/password', { current: 'wrong', next: makePassword() })).code, 'password_current')
  assert.equal((await person.post('/password', { current: person.password, next: makePassword() })).status, 200)
  assert.equal((await other.get('/me')).data.user, null)
  assert.ok((await person.get('/me')).data.user)
})

test('a reset link replaces the password and ends sessions', async () => {
  const person = await app.member(admin, 'instructor')
  const { people } = (await admin.get('/people')).data
  const { id } = people.find((item) => item.phone === person.phone)
  const { token } = (await admin.post(`/people/${id}/reset`)).data
  const renewed = await app.join(token)
  assert.equal((await person.get('/me')).data.user, null)
  assert.equal((await app.visitor().post('/login', { phone: person.phone, password: person.password })).status, 401)
  assert.equal((await app.visitor().post('/login', { phone: person.phone, password: renewed.password })).status, 200)
})

test('disabling an account signs it out and blocks it', async () => {
  const person = await app.member(admin, 'instructor')
  const { people } = (await admin.get('/people')).data
  const { id } = people.find((item) => item.phone === person.phone)
  const { token } = (await admin.post(`/people/${id}/reset`)).data
  assert.equal((await admin.post(`/people/${id}/active`, { active: false })).status, 200)
  assert.equal((await person.get('/me')).data.user, null)
  assert.equal((await app.visitor().post('/login', { phone: person.phone, password: person.password })).status, 401)
  assert.equal((await app.visitor().get(`/invites/${token}`)).status, 410, 'old reset links stop working')
})

test('staff cannot take over admins or other staff, or invite staff', async () => {
  const [staff, colleague] = [await app.member(admin, 'staff'), await app.member(admin, 'staff')]
  const { people } = (await staff.get('/people')).data
  assert.ok(!JSON.stringify(people).includes('scrypt'))
  for (const phone of [admin.phone, colleague.phone, staff.phone]) {
    const { id } = people.find((item) => item.phone === phone)
    assert.equal((await staff.post(`/people/${id}/reset`)).status, 403)
    assert.equal((await staff.post(`/people/${id}/active`, { active: false })).status, 403)
  }
  assert.equal((await staff.post('/people', { role: 'staff', name: 'x', phone: makePhone() })).status, 400)
  assert.equal((await admin.post('/people', { role: 'admin', name: 'x', phone: makePhone() })).status, 400)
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
  assert.equal((await student.post('/submissions', {})).status, 403)
})

test('recruitment is closed to the public unless switched on', async () => {
  const form = { name: 'Applicant', phone: makePhone(), exam: 'korean', experience: 'Taught for two years' }
  assert.equal((await app.visitor().post('/applications', form)).code, 'recruiting_closed')
  assert.equal((await admin.post('/applications', form)).status, 200)
  assert.equal((await admin.post('/applications', { ...form, phone: makePhone(), sampleUrl: 'javascript:alert(1)' })).code, 'link_https')
})

test('unknown addresses, broken text and oversized text are refused politely', async () => {
  assert.equal((await admin.get('/nothing')).status, 404)
  assert.equal((await admin.post('/people/not-an-id/reset')).status, 404)
  assert.equal((await admin.send('POST', '/login', Buffer.from('{'), { 'Content-Type': 'application/json' })).status, 400)
  assert.equal((await admin.post('/login', { phone: 'x'.repeat(1024 * 1024 + 10) })).status, 413)
})

test('a phone number typed as "+95 09…" is the same account', () => {
  assert.equal(normalisePhone('+95 09 123 456 789'), '+959123456789')
  assert.equal(normalisePhone('+95 09 123 456 789'), normalisePhone('09 123 456 789'))
})

test('text the database cannot store is cleaned, not answered with a server error', async () => {
  const admin = await app.admin()
  const phone = makePhone()
  const reply = await admin.post('/applications', { name: 'A\0B', phone, exam: 'ged', experience: 'ok \ud83d' })
  assert.equal(reply.status, 200)
  const { applications } = (await admin.get('/applications')).data
  assert.equal(applications.find((item) => item.phone === phone).name, 'AB')
})

test('a broken body that Vercel has already read is the sender\'s mistake', async () => {
  const req = { headers: { 'content-type': 'application/json' }, get body() { throw new Error('Invalid JSON') } }
  await assert.rejects(readJson(req), { status: 400, code: 'bad_request' })
})
