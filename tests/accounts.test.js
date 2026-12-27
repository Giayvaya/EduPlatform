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
    Array.from({ length: 124 }, () => app.visitor().post('/login', { phone: makePhone(), password: 'x' })),
  )
  app.setAddress('10.0.0.1')
  assert.ok(replies.filter((reply) => reply.status === 429).length >= 4)
  const refused = await app.visitor().post('/login', { phone: admin.phone, password: admin.password })
  assert.equal(refused.status, 200, 'other addresses are not affected')
})

test('a whole class can sign in at the same moment from one address', async () => {
  const people = await Promise.all(Array.from({ length: 8 }, () => app.member(admin, 'student', { courseSlug: 'korean-basics' })))
  app.setAddress('10.8.8.8')
  // Every sign-in counts as a wrong one until its password is checked.
  const replies = await Promise.all(Array.from({ length: 40 }, (_, i) => app.visitor().post('/login', { phone: people[i % 8].phone, password: people[i % 8].password })))
  app.setAddress('10.0.0.1')
  assert.deepEqual([...new Set(replies.map((reply) => reply.status))], [200])
})

test('staff find an account by a part of its name or number, also an old one', async () => {
  const person = await app.member(admin, 'student', { courseSlug: 'korean-basics' })
  const find = async (text) => (await admin.post('/people/search', { text })).data.people.map((item) => item.phone)
  const [{ phone }] = await app.db.query('SELECT phone FROM users WHERE phone = $1', [person.phone])
  const local = `0${phone.slice(3)}`
  for (const text of [phone, local, local.slice(2), local.replace(/\d/g, (digit) => '၀၁၂၃၄၅၆၇၈၉'[digit])]) assert.ok((await find(text)).includes(phone), text)
  assert.ok((await find('TEST STUD')).includes(phone))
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
  assert.equal((await instructor.post('/submissions', {})).status, 404, 'teachers send nothing on the site')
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

const newStudent = (extra) => ({ name: 'New Student', phone: makePhone(), password: makePassword(), acceptTerms: true, ...extra })

test('register: a student is signed in at once, and can sign in again later', async () => {
  const form = newStudent({ role: 'admin', phone_confirmed: true, courseSlug: 'korean-basics' })
  const person = app.visitor()
  const reply = await person.post('/register', form)
  assert.equal(reply.status, 200)
  assert.deepEqual(reply.data.user, (await person.get('/me')).data.user)
  assert.equal(reply.data.user.role, 'student', 'nobody chooses a higher role')
  assert.match(reply.headers.get('set-cookie'), /HttpOnly; SameSite=Lax/)
  assert.deepEqual((await person.get('/learn')).data.courses, [], 'nobody gives themselves a course')
  assert.equal((await person.get('/people')).status, 403)

  await person.post('/logout')
  assert.equal((await person.get('/me')).data.user, null)
  assert.equal((await person.post('/login', { phone: form.phone.slice(1), password: form.password })).status, 200)

  const [row] = await app.db.query('SELECT * FROM users WHERE phone = $1', [form.phone])
  assert.ok(!JSON.stringify(row).includes(form.password))
  assert.ok(row.privacy_version && row.privacy_agreed_at)
  const { people } = (await admin.get('/people')).data
  assert.equal(people.find((item) => item.phone === form.phone).phone_confirmed, false)
})

test('register: what is missing or weak is refused by name', async () => {
  const cases = [
    [{ name: '  ' }, 'field_missing'],
    [{ name: 'x'.repeat(81) }, 'text_long'],
    [{ phone: '12' }, 'phone_wrong'],
    [{ password: 'short' }, 'password_short'],
    [{ password: 'password123' }, 'password_common'],
    [{ acceptTerms: 'yes' }, 'terms_needed'],
  ]
  for (const [change, code] of cases) {
    const form = newStudent(change)
    const reply = await app.visitor().post('/register', form)
    assert.deepEqual([reply.status, reply.code], [400, code])
    assert.deepEqual(await app.db.query('SELECT 1 FROM users WHERE phone = $1', [form.phone]), [])
  }
  const elsewhere = await app.visitor().post('/register', newStudent(), { Origin: 'https://example.com' })
  assert.equal(elsewhere.code, 'wrong_origin')
})

test('register: one phone number is one account, also at the same moment', async () => {
  const phone = makePhone()
  const spellings = [phone, phone.slice(1), phone.replace('+', '00')]
  const replies = await Promise.all(spellings.map((text) => app.visitor().post('/register', newStudent({ phone: text }))))
  assert.deepEqual(replies.map((reply) => reply.status).sort(), [200, 409, 409])
  assert.ok(replies.every((reply) => reply.status === 200 || reply.code === 'phone_taken'))
  assert.equal((await app.visitor().post('/register', newStudent({ phone: admin.phone }))).code, 'phone_taken')
  assert.equal((await app.visitor().post('/login', { phone: admin.phone, password: admin.password })).status, 200)
})

test('register: nobody can take a number that staff have invited', async () => {
  const { phone, token } = await app.invite(admin, 'instructor')
  assert.equal((await app.visitor().post('/register', newStudent({ phone }))).code, 'invite_waiting')
  await app.join(token)
})

test('register: too many from one address are refused, and signing in still works', async () => {
  app.setAddress('10.8.8.8')
  const replies = []
  for (let turn = 0; turn < 42; turn++) replies.push((await app.visitor().post('/register', newStudent({ phone: admin.phone }))).status)
  const login = await app.visitor().post('/login', { phone: admin.phone, password: admin.password })
  app.setAddress('10.0.0.1')
  assert.deepEqual([...new Set(replies.slice(0, 40))], [409])
  assert.deepEqual(replies.slice(40), [429, 429])
  assert.equal(login.status, 200)
  assert.equal((await app.visitor().post('/register', newStudent())).status, 200, 'other addresses are not affected')
})

test('register: a student who is accepted as a teacher keeps the account', async () => {
  const form = newStudent()
  const student = app.visitor()
  const { data } = await student.post('/register', form)
  await admin.post('/applications', { name: 'Teacher Name', phone: form.phone, exam: 'korean', experience: 'Two years' })
  const { applications } = (await admin.get('/applications')).data
  const { id } = applications.find((item) => item.phone === form.phone)
  const approved = await admin.post(`/applications/${id}/review`, { status: 'approved' })
  assert.equal(approved.status, 200)
  assert.equal((await student.get('/me')).data.user.role, 'student', 'nothing changes before the link is used')

  const teacher = await app.join(approved.data.invite.token)
  assert.deepEqual((await teacher.get('/me')).data.user, { id: data.user.id, name: 'Teacher Name', role: 'instructor' })
  assert.equal((await student.get('/me')).data.user, null, 'the old sign-in ends')
  assert.equal((await app.visitor().post('/login', form)).status, 401, 'the old password ends')
  const [row] = await app.db.query('SELECT phone_confirmed FROM users WHERE id = $1', [data.user.id])
  assert.equal(row.phone_confirmed, true)
  assert.equal((await admin.post('/people', { role: 'instructor', name: 'x', phone: form.phone })).code, 'phone_taken')
})

test('register: it can be switched off, and links from staff still work', async () => {
  const closed = await startTestApp({ registering: false })
  try {
    assert.equal((await closed.visitor().get('/me')).data.registering, false)
    assert.equal((await closed.visitor().post('/register', newStudent())).code, 'registration_closed')
    await closed.member(await closed.admin(), 'instructor')
  } finally {
    await closed.close()
  }
})

test('a number in a name is not looked for in every phone number', async () => {
  const name = 'Zeya 7'
  const hash = await hashPassword(makePassword())
  const add = (named, phone) => app.db.query("INSERT INTO users (phone, display_name, role, password_hash) VALUES ($1, $2, 'student', $3)", [phone, named, hash])
  await add(name, makePhone())
  await add('Somebody', '+959777777777')
  const { people } = (await admin.post('/people/search', { text: name })).data
  assert.deepEqual(people.map((person) => person.name), [name])
})

test('recruitment: too many applications from one address are refused, but not for staff', async () => {
  const open = await startTestApp({ recruiting: true })
  try {
    const apply = (who) => who.post('/applications', { name: 'A', phone: makePhone(), exam: 'korean', experience: 'x' })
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
  assert.equal((await app.visitor().post('/login', { phone: odd, password: odd })).code, 'login_wrong')
  assert.equal((await app.visitor().post('/register', { name: 'A', phone: odd, password: odd })).code, 'phone_wrong')
})
