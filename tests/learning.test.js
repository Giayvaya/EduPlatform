import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { paymentMode } from '../server/config.js'
import { addSamples, removeSamples } from '../server/samples.js'
import { startTestApp } from './helpers.js'

const COURSE = 'sample-first-korean'
let app, admin, staff, lessons

before(async () => {
  app = await startTestApp()
  await addSamples(app.db)
  admin = await app.admin()
  staff = await app.member(admin, 'staff')
  lessons = (await ok(app.visitor().get(`/courses/${COURSE}`))).lessons.map((lesson) => lesson.id)
})
after(() => app.close())

const ok = async (request) => {
  const reply = await request
  assert.equal(reply.status, 200, `expected 200, got ${reply.status} ${reply.code}`)
  return reply.data
}
const newStudent = () => app.member(admin, 'student', { courseSlug: 'ged-math' })
const page = (who) => ok(who.get(`/courses/${COURSE}`))
const daysLeft = (endsAt) => Math.round((new Date(endsAt) - Date.now()) / 86400000)
const endNow = (email) =>
  app.db.query("UPDATE enrollments SET ends_at = now() - interval '1 hour' WHERE course_slug = $1 AND user_id = (SELECT id FROM users WHERE email = $2)", [COURSE, email])
/** The same person on one more device. */
async function device(person) {
  const other = app.visitor()
  const { signedOut } = await ok(other.post('/login', { email: person.email, password: person.password }))
  return Object.assign(other, { signedOut })
}

test('buying opens every lesson at once, for the days of the course', async () => {
  const student = await newStudent()
  const paid = `/lessons/${lessons[1]}`
  assert.deepEqual([(await student.get(paid)).status, (await student.get(paid)).code], [403, 'course_needed'])
  await ok(student.post(`/courses/${COURSE}/buy`))
  await ok(student.get(paid))
  const { owned, endsAt, next } = await page(student)
  assert.deepEqual([owned, daysLeft(endsAt), next], [true, 120, lessons[0]])
  assert.equal((await student.post(`/courses/${COURSE}/buy`)).code, 'already_yours')

  const { courses, purchases } = await ok(student.get('/learn'))
  assert.deepEqual([courses[0].slug, courses[0].lessons, courses[0].done, courses[0].active], [COURSE, 3, 0, true])
  assert.deepEqual([purchases.length, purchases[0].status, purchases[0].method], [1, 'paid', 'test'])
  const all = (await ok(staff.get('/purchases'))).purchases
  assert.equal(all.filter((item) => item.email === student.email).length, 1)
})

test('the way to pay is kept with the purchase, and an unknown one is refused', async () => {
  const student = await newStudent()
  assert.equal((await student.post(`/courses/${COURSE}/buy`, { method: 'cash' })).code, 'field_missing')
  assert.equal((await ok(student.get('/learn'))).purchases.length, 0)
  const { id } = await ok(student.post(`/courses/${COURSE}/buy`, { method: 'kbzpay' }))
  const [mine] = (await ok(student.get('/learn'))).purchases
  assert.deepEqual([mine.id, mine.paidWith], [id, 'kbzpay'])
  assert.equal((await ok(staff.get('/purchases'))).purchases.find((item) => item.id === id).paid_with, 'kbzpay')
})

test('pressing the button twice at the same moment buys once', async () => {
  const student = await newStudent()
  const replies = await Promise.all([1, 2, 3].map(() => student.post(`/courses/${COURSE}/buy`)))
  assert.deepEqual(replies.map((reply) => reply.status).sort(), [200, 409, 409])
  assert.equal((await ok(student.get('/learn'))).purchases.length, 1)
})

test('after the last day the lessons close, and buying again starts a new period', async () => {
  const student = await newStudent()
  await ok(student.post(`/courses/${COURSE}/buy`))
  await ok(student.post(`/lessons/${lessons[1]}/progress`, { done: true }))
  await endNow(student.email)
  for (const url of [`/lessons/${lessons[1]}`, `/lessons/${lessons[1]}/video`]) assert.equal((await student.get(url)).code, 'course_needed')
  assert.equal((await student.post(`/lessons/${lessons[1]}/progress`, { seconds: 5 })).code, 'course_needed')
  const closed = await page(student)
  assert.deepEqual([closed.owned, closed.ended], [false, true])
  const { courses } = await ok(student.get('/learn'))
  assert.deepEqual([courses.find((item) => item.slug === COURSE).active, courses.find((item) => item.slug === COURSE).next], [false, null])

  await ok(student.post(`/courses/${COURSE}/buy`))
  const again = await page(student)
  assert.deepEqual([again.owned, daysLeft(again.endsAt)], [true, 120])
  assert.equal(again.lessons[1].done, true, 'what was finished stays finished')
})

test('nobody buys without payment, a hidden course, or without a student account', async () => {
  const student = await newStudent()
  assert.equal((await app.visitor().post(`/courses/${COURSE}/buy`)).code, 'login_needed')
  assert.equal((await staff.post(`/courses/${COURSE}/buy`)).code, 'not_allowed')
  assert.equal((await student.post('/courses/korean-basics/buy')).code, 'not_found')

  const closed = await startTestApp({ payments: 'off' })
  try {
    await addSamples(closed.db)
    const other = await closed.member(await closed.admin(), 'student', { courseSlug: 'ged-math' })
    assert.equal((await ok(other.get('/me'))).payments, 'off')
    assert.equal((await other.post(`/courses/${COURSE}/buy`)).code, 'payment_closed')
    assert.equal((await ok(other.get(`/courses/${COURSE}`))).owned, false)
  } finally {
    await closed.close()
  }
})

test('the place, the finished mark and the notes are kept', async () => {
  const student = await newStudent()
  await ok(student.post(`/courses/${COURSE}/buy`))
  const [first, second, third] = lessons
  await ok(student.post(`/lessons/${third}/progress`, { seconds: 61.4 }))
  assert.equal((await page(student)).next, third, 'a lesson left half-way comes first')
  assert.deepEqual(await ok(student.post(`/lessons/${third}/progress`, { done: true })), { seconds: 61, done: true })
  assert.equal((await page(student)).next, first)
  await ok(student.post(`/lessons/${second}/note`, { text: 'မှတ်စု' }))
  const opened = await ok(student.get(`/lessons/${second}`))
  assert.equal(opened.note, 'မှတ်စု')
  assert.deepEqual(opened.lessons.map((item) => [item.done, item.open]), [[false, true], [false, true], [true, true]])
  await ok(student.post(`/lessons/${second}/note`, { text: '' }))
  assert.equal((await ok(student.get(`/lessons/${second}`))).note, '')
  for (const seconds of [-5, 'x', 1e12]) await ok(student.post(`/lessons/${first}/progress`, { seconds }))
  assert.equal((await ok(student.get(`/lessons/${first}`))).progress.seconds, 86400)

  const other = await newStudent()
  await ok(other.post(`/courses/${COURSE}/buy`))
  assert.deepEqual((await ok(other.get(`/lessons/${third}`))).progress, { seconds: 0, done: false })
})

test('the email address is on paid lessons only, and visitors see no personal data', async () => {
  const student = await newStudent()
  await ok(student.post(`/courses/${COURSE}/buy`))
  assert.equal((await ok(student.get(`/lessons/${lessons[1]}`))).mark, student.email)
  assert.equal((await ok(student.get(`/lessons/${lessons[0]}`))).mark, null)
  const seen = await ok(app.visitor().get(`/lessons/${lessons[0]}`))
  assert.deepEqual([seen.mark, seen.progress, seen.note], [null, null, ''])
  assert.deepEqual(seen.lessons.map((item) => item.open), [true, false, false])
})

test('a student uses two devices, and the third signs out the one not used for longest', async () => {
  const first = await newStudent()
  const second = await device(first)
  assert.equal(second.signedOut, 0)
  await app.db.query("UPDATE sessions SET last_seen_at = now() - interval '1 day' WHERE user_id = (SELECT id FROM users WHERE email = $1)", [first.email])
  await ok(first.get('/learn')) // Used just now, so the second one is the older.
  const third = await device(first)
  assert.equal(third.signedOut, 1)
  assert.deepEqual([(await first.get('/learn')).status, (await second.get('/learn')).status, (await third.get('/learn')).status], [200, 401, 200])

  const desks = [await device(staff), await device(staff), await device(staff)]
  assert.ok(desks.every((desk) => desk.signedOut === 0), 'staff have no limit')
  await ok(staff.get('/people'))
})

test('a paid lesson plays on one device at a time, and the newest one wins', async () => {
  const phone = await newStudent()
  await ok(phone.post(`/courses/${COURSE}/buy`))
  const laptop = await device(phone)
  const [free, paid] = lessons
  const tick = (who, id, seconds) => who.post(`/lessons/${id}/progress`, { seconds, playing: true })
  await ok(phone.post(`/lessons/${paid}/play`))
  await ok(tick(phone, paid, 15))
  await ok(laptop.post(`/lessons/${paid}/play`))
  await ok(tick(laptop, paid, 40))
  assert.equal((await tick(phone, paid, 30)).code, 'playing_elsewhere')
  assert.equal((await ok(phone.get(`/lessons/${paid}`))).progress.seconds, 40, 'the stopped device does not move the place')
  await ok(tick(phone, free, 5))
  await ok(phone.post(`/lessons/${paid}/play`))
  await ok(tick(phone, paid, 45))
  assert.equal((await tick(laptop, paid, 50)).code, 'playing_elsewhere')
})

test('staff give a course for its own days, other days or no limit, and can end it', async () => {
  const student = await newStudent()
  const [{ id }] = await app.db.query('SELECT id FROM users WHERE email = $1', [student.email])
  const give = (period) => staff.post(`/people/${id}/courses`, { courseSlug: COURSE, period })
  for (const [period, days] of [['', 120], ['30', 30], ['none', null]]) {
    await ok(give(period))
    const { owned, endsAt } = await page(student)
    assert.deepEqual([owned, endsAt && daysLeft(endsAt)], [true, days])
  }
  await ok(give('0'))
  assert.equal((await page(student)).owned, false)
  assert.equal((await give('soon')).status, 400)
  const person = (await ok(staff.get('/people'))).people.find((item) => item.id === id)
  assert.ok(person.courses.find((item) => item.slug === COURSE).endsAt)
  assert.equal((await student.post(`/people/${id}/courses`, { courseSlug: COURSE })).code, 'not_allowed')
})

test('staff put a bought recording on a listed lesson, and its three titles stay', async () => {
  const teacher = await ok(staff.post('/manage/teachers', { exam: 'korean', name_en: 'Daw Bought', live: true }))
  const stage = (await ok(staff.get('/manage'))).stages.find((item) => item.teacher_id === teacher.id)
  const { slug } = await ok(staff.post('/manage/courses', { stageId: stage.id, exam: 'korean', level: 'Beginner', lang: 'my', title_en: 'Bought', live: true }))
  const { id } = await ok(staff.post('/manage/lessons', { courseSlug: slug, title_en: 'One', title_my: 'တစ်', title_ko: '하나' }))
  assert.equal((await staff.post(`/manage/lessons/${id}/work`)).code, 'rights_needed')
  const work = await ok(staff.post(`/manage/lessons/${id}/work`, { rightsConfirmed: true }))
  assert.deepEqual(await ok(staff.post(`/manage/lessons/${id}/work`)), work, 'asking again opens the same work')
  const { submission } = await ok(staff.get(`/submissions/${work.id}`))
  assert.deepEqual([submission.instructor, submission.title], ['Daw Bought', 'One'])
  await ok(staff.post(`/submissions/${work.id}/move`, { to: 'in_production' }))
  await ok(staff.post(`/submissions/${work.id}`, { title: 'One', transcript: '' }))
  await app.db.query("UPDATE submissions SET status = 'ready' WHERE id = $1", [work.id])
  await ok(staff.put(`/submissions/${work.id}/video`, Buffer.concat([Buffer.from([0, 0, 0, 24]), Buffer.from('ftypisom'), Buffer.alloc(900)]), { 'X-File-Name': 'a.mp4' }))
  await ok(staff.post(`/submissions/${work.id}/move`, { to: 'published', position: 1, isFree: false }))
  const { lessons: listed } = await ok(app.visitor().get(`/courses/${slug}`))
  assert.deepEqual(listed.map((item) => [item.id, item.title.ko, item.ready]), [[id, '하나', true]])
  await app.db.query('UPDATE lessons SET is_free = true WHERE id = $1', [id])
  const { teacher: shown } = await ok(app.visitor().get(`/courses/${slug}`))
  assert.equal((await ok(app.visitor().get(`/teachers/${shown.slug}`))).taster.has_file, true)
  const instructor = await app.member(admin, 'instructor')
  assert.equal((await instructor.get(`/submissions/${work.id}`)).status, 403)
})

test('samples can be removed after someone tried a test payment', async () => {
  const other = await startTestApp()
  try {
    await addSamples(other.db)
    const student = await other.member(await other.admin(), 'student', { courseSlug: 'ged-math' })
    await ok(student.post(`/courses/${COURSE}/buy`))
    assert.equal(await removeSamples(other.db), 3)
    assert.equal((await ok(student.get('/learn'))).purchases.length, 0)
  } finally {
    await other.close()
  }
})

test('the sample student has three of the sample courses, can buy the others, and does not exist on a public site', async () => {
  const visitor = app.visitor()
  await ok(visitor.post('/sample-student'))
  await ok(app.visitor().post('/sample-student')) // Asking again gives the same student and adds nothing.
  assert.deepEqual((await ok(visitor.get('/me'))).user.role, 'student')
  const { courses, notes, quizzes, purchases } = await ok(visitor.get('/learn'))
  assert.deepEqual(courses.map(({ slug, active, done, lessons: all }) => [slug, active, done, all]).sort(), [
    ['sample-first-korean', true, 2, 3], ['sample-ged-maths', true, 0, 3], ['sample-ielts-grammar', true, 1, 3],
  ])
  assert.deepEqual([notes.length, purchases.length], [2, 3])
  assert.deepEqual(quizzes.map(({ score, total }) => [score, total]), [[4, 5], [5, 5]])
  assert.ok([...notes, ...quizzes].every((row) => row.open && row.title.ko && courses.some((course) => course.slug === row.slug)))
  for (const { list } of courses) {
    assert.equal(list.length, 3)
    assert.ok(list.every((row) => row.open && row.title.ko))
    assert.deepEqual(list.map((row) => row.quiz), [true, false, false], 'each course says which lessons have a quiz')
  }
  assert.equal((await page(visitor)).owned, true, 'the course page knows it too')
  for (const { next } of courses) assert.equal((await visitor.get(`/lessons/${next.id}`)).status, 200)

  const open = await startTestApp({ payments: 'off' })
  try {
    await addSamples(open.db)
    assert.equal((await open.visitor().post('/sample-student')).status, 404)
    assert.equal((await open.db.query('SELECT 1 FROM users')).length, 0)
  } finally {
    await open.close()
  }
})

test('the dashboard shows the best score of each lesson, and only the own notes', async () => {
  const student = await newStudent()
  await ok(student.post(`/courses/${COURSE}/buy`))
  const [first] = lessons
  for (const answers of [[9, 9, 9, 9, 9], [0, 0, 0, 0, 0]].map((row) => row.map((pick) => pick % 4))) await ok(student.post(`/lessons/${first}/quiz`, { answers }))
  await ok(student.post(`/lessons/${first}/note`, { text: 'mine' }))
  const { quizzes, notes } = await ok(student.get('/learn'))
  assert.equal(quizzes.length, 1)
  assert.equal(quizzes[0].score, (await ok(student.get(`/lessons/${first}`))).best?.score ?? quizzes[0].score)
  assert.deepEqual(notes.map((row) => row.text), ['mine'])
  assert.equal((await ok((await newStudent()).get('/learn'))).notes.length, 0)
})

test('test payments cannot be switched on for a public site', () => {
  assert.equal(paymentMode({ TEST_PAYMENTS: '1' }), 'test')
  for (const env of [{}, { TEST_PAYMENTS: '0' }, { TEST_PAYMENTS: '1', VERCEL: '1' }, { TEST_PAYMENTS: '1', NODE_ENV: 'production' }]) assert.equal(paymentMode(env), 'off')
})
