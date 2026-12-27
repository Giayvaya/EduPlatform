import assert from 'node:assert/strict'
import { readdir } from 'node:fs/promises'
import path from 'node:path'
import { after, before, test } from 'node:test'
import { contentProblems } from '../server/content.js'
import { SAMPLE_EXAMS, SAMPLE_MATERIALS } from '../server/sample-materials.js'
import { addSamples } from '../server/samples.js'
import { startTestApp } from './helpers.js'

const COURSE = 'sample-first-korean'
const OTHER = 'sample-ged-maths'
const RIGHT = SAMPLE_EXAMS[COURSE].questions.map((question) => question.answer)
const WRONG = RIGHT.map((answer) => (answer + 1) % 4)
let app, admin, staff, buyer, outsider, lessons
const printed = []

before(async () => {
  app = await startTestApp({
    printPdf: async (html, options) => {
      printed.push({ html, ...options })
      return Buffer.from(`%PDF-1.7 ${printed.length}`)
    },
  })
  await addSamples(app.db)
  admin = await app.admin()
  ;[staff, buyer, outsider] = await Promise.all([app.member(admin, 'staff'), student(COURSE), student(OTHER)])
  lessons = (await ok(app.visitor().get(`/courses/${COURSE}`))).lessons.map((lesson) => lesson.id)
})
after(() => app.close())

const ok = async (request) => {
  const reply = await request
  assert.equal(reply.status, 200, `expected 200, got ${reply.status} ${reply.code}`)
  return reply.data
}
const student = (courseSlug) => app.member(admin, 'student', { courseSlug })
const idOf = async (person) => (await ok(person.get('/me'))).user.id
const examUrl = `/courses/${COURSE}/exam`
const attemptUrl = ({ id }, action) => `/exam-attempts/${id}/${action}`

test('the sample test, handouts and workbooks are complete', () => {
  for (const content of Object.values(SAMPLE_EXAMS)) assert.deepEqual(contentProblems('exam', content), [])
  for (const materials of Object.values(SAMPLE_MATERIALS)) {
    assert.deepEqual(Object.keys(materials).sort(), ['handout', 'quiz', 'summary', 'workbook'])
    for (const [kind, content] of Object.entries(materials)) assert.deepEqual(contentProblems(kind, content), [])
  }
})

// ------------------------------------------------------------------ the test

test('a test: no answers before it is handed in, then the first and the best score', async () => {
  const before = await ok(buyer.get(examUrl))
  assert.deepEqual([before.exam.questions, before.exam.minutes, before.open, before.results.count], [5, 10, null, 0])
  const first = await ok(buyer.post(examUrl))
  assert.ok(first.seconds > 590 && first.seconds <= 600)
  assert.deepEqual(Object.keys(first.questions[0]).sort(), ['options', 'question'], 'the answers stay on the server')
  await ok(buyer.post(attemptUrl(first, 'answers'), { answers: [RIGHT[0], null, null, null, null] }))

  // Opened again on another device, it goes on with the saved answers and the same clock.
  const again = await ok(buyer.post(examUrl))
  assert.deepEqual([again.id, again.answers[0]], [first.id, RIGHT[0]])
  assert.ok(!JSON.stringify(await ok(buyer.get(examUrl))).includes('explanation'))

  const done = await ok(buyer.post(attemptUrl(first, 'submit'), { answers: [RIGHT[0], RIGHT[1], WRONG[2], null, null] }))
  assert.deepEqual([done.score, done.total, done.passed, done.questions[2].answer, done.questions[2].chosen], [2, 5, false, RIGHT[2], WRONG[2]])
  assert.equal((await ok(buyer.post(attemptUrl(first, 'submit'), { answers: RIGHT }))).score, 2, 'handing it in twice changes nothing')
  assert.equal((await buyer.post(attemptUrl(first, 'answers'), { answers: RIGHT })).code, 'exam_over')

  const second = await ok(buyer.post(examUrl))
  assert.equal((await ok(buyer.post(attemptUrl(second, 'submit'), { answers: RIGHT }))).passed, true)
  const [mine] = (await ok(buyer.get('/learn'))).tests
  assert.deepEqual([mine.slug, mine.count, mine.first.score, mine.first.passed, mine.best.score, mine.best.passed], [COURSE, 2, 2, false, 5, true])
})

test('when the time is over the saved answers are marked, also if the student never comes back', async () => {
  const person = await student(COURSE)
  const attempt = await ok(person.post(examUrl))
  await ok(person.post(attemptUrl(attempt, 'answers'), { answers: [RIGHT[0], RIGHT[1], RIGHT[2], null, null] }))
  await app.db.query("UPDATE exam_attempts SET ends_at = now() - interval '1 minute' WHERE id = $1", [attempt.id])
  assert.equal((await person.post(attemptUrl(attempt, 'answers'), { answers: RIGHT })).code, 'exam_over')
  assert.equal((await ok(person.post(attemptUrl(attempt, 'submit'), { answers: RIGHT }))).score, 3, 'answers sent too late do not count')

  const left = await ok(person.post(examUrl))
  await app.db.query("UPDATE exam_attempts SET ends_at = now() - interval '1 minute' WHERE id = $1", [left.id])
  const [mine] = (await ok(person.get('/learn'))).tests
  assert.deepEqual([mine.count, mine.started, mine.first.score], [2, false, 3])
})

test('a test is only for people who have the course, and each person has their own', async () => {
  assert.equal((await app.visitor().get(examUrl)).status, 401)
  assert.equal((await outsider.get(examUrl)).code, 'course_needed')
  assert.equal((await outsider.post(examUrl)).code, 'course_needed')
  const person = await student(COURSE)
  const [one, two] = await Promise.all([ok(person.post(examUrl)), ok(person.post(examUrl))])
  assert.equal(one.id, two.id, 'pressing the button twice starts one test')
  assert.equal((await buyer.post(attemptUrl(one, 'submit'), { answers: RIGHT })).status, 404)
  for (const answers of [undefined, [0], ['0', 0, 0, 0, 0], [4, 0, 0, 0, 0]]) {
    assert.equal((await person.post(attemptUrl(one, 'answers'), { answers })).status, 400)
  }
})

test('staff write the test, and a hidden one is not there for students', async () => {
  const url = `/manage/courses/${OTHER}/exam`
  const { exam } = await ok(staff.get(`/manage/courses/${OTHER}/study`))
  const form = { ...exam, live: false }
  assert.equal((await outsider.post(url, form)).status, 403)
  assert.equal((await staff.post(url, { ...form, minutes: '' })).code, 'field_missing')
  assert.equal((await staff.post(url, { ...form, content: { title: 'x', questions: [] } })).code, 'content_wrong')
  const running = await ok(outsider.post(`/courses/${OTHER}/exam`))
  const changed = structuredClone(form)
  changed.content.questions[0].answer = (changed.content.questions[0].answer + 1) % 4
  await ok(staff.post(url, changed))
  assert.equal((await outsider.get(`/courses/${OTHER}/exam`)).status, 404)
  await ok(staff.get(`/courses/${OTHER}/exam`))
  // A test that has started is marked as it was.
  const answers = exam.content.questions.map((question) => question.answer)
  assert.equal((await ok(outsider.post(attemptUrl(running, 'submit'), { answers }))).score, 5)
  await ok(staff.post(url, exam))
})

// ----------------------------------------------------- questions and answers

test('a question: the course sees it with a name and no phone, and it is new until the student looks', async () => {
  const url = `/lessons/${lessons[0]}/questions`
  const [asker, reader] = await Promise.all([student(COURSE), student(COURSE)])
  assert.equal((await outsider.get(url)).code, 'course_needed', 'a free lesson is not enough')
  assert.equal((await outsider.post(url, { text: 'x' })).code, 'course_needed')
  assert.equal((await asker.post(url, { text: ' ' })).code, 'field_missing')
  const { id } = await ok(asker.post(url, { text: 'First' }))
  await ok(asker.post(`/questions/${id}`, { text: 'Why is it 임니다?' }))
  assert.equal((await reader.post(`/questions/${id}`, { text: 'mine now' })).code, 'question_answered')
  assert.equal((await reader.post(`/questions/${id}/remove`)).code, 'question_answered')

  const waiting = (await ok(staff.get('/questions'))).questions.find((item) => item.id === id)
  assert.deepEqual([waiting.waiting, waiting.course.en], [true, 'First Korean'])
  assert.equal((await reader.post(`/questions/${id}/answer`, { text: 'x' })).status, 403)
  const answer = await ok(staff.post(`/questions/${id}/answer`, { text: 'ㅂ changes before ㄴ.' }))
  const fresh = async () => (await ok(asker.get('/learn'))).questions.find((item) => item.id === id).fresh
  assert.equal(await fresh(), true)

  const raw = await reader.get(url)
  const seen = raw.data.questions.find((item) => item.id === id)
  assert.deepEqual([seen.text, seen.mine, seen.answers.length, seen.answers[0].name], ['Why is it 임니다?', false, 1, null])
  assert.ok(!raw.raw.toString().includes(asker.phone.slice(3)))
  assert.equal(await fresh(), true, 'another reader does not count')
  await ok(asker.get(url))
  assert.equal(await fresh(), false)
  assert.equal((await asker.post(`/questions/${id}/remove`)).code, 'question_answered')

  // Hidden: gone for the others, marked for the person who wrote it, still there for staff.
  await ok(staff.post(`/answers/${answer.id}/hide`, { hidden: true }))
  assert.equal((await ok(reader.get(url))).questions.find((item) => item.id === id).answers.length, 0)
  await ok(staff.post(`/questions/${id}/hide`, { hidden: true }))
  assert.ok(!(await ok(reader.get(url))).questions.some((item) => item.id === id))
  assert.equal((await ok(asker.get(url))).questions.find((item) => item.id === id).hidden, true)
  assert.equal((await reader.post(`/questions/${id}/hide`, { hidden: false })).status, 403)
  await ok(staff.post(`/questions/${id}/hide`, { hidden: false }))
  assert.ok((await ok(reader.get(url))).questions.some((item) => item.id === id))

  const extra = await ok(reader.post(url, { text: 'Delete me' }))
  await ok(reader.post(`/questions/${extra.id}/remove`))
  assert.ok(!(await ok(reader.get(url))).questions.some((item) => item.id === extra.id))
})

test('the Q&A of a course: every lesson in one list, and reading it marks the answers as seen', async () => {
  const url = `/courses/${COURSE}/questions`
  const [asker, reader] = await Promise.all([student(COURSE), student(COURSE)])
  assert.equal((await app.visitor().get(url)).status, 401)
  assert.equal((await outsider.get(url)).code, 'course_needed')
  assert.equal((await outsider.get('/courses/no-such-course/questions')).status, 404)
  await app.db.query('UPDATE courses SET live = false WHERE slug = $1', [COURSE])
  assert.equal((await outsider.get(url)).status, 404, 'a course that is not on sale is not told to others')
  assert.equal((await outsider.get(`/courses/${COURSE}/book`)).status, 404)
  assert.equal((await asker.get(url)).status, 200)
  await app.db.query('UPDATE courses SET live = true WHERE slug = $1', [COURSE])
  const first = await ok(asker.post(`/lessons/${lessons[0]}/questions`, { text: 'About the first' }))
  const second = await ok(asker.post(`/lessons/${lessons[1]}/questions`, { text: 'About the second' }))
  await ok(staff.post(`/questions/${first.id}/answer`, { text: 'Here' }))
  const { lessons: [other] } = await ok(app.visitor().get(`/courses/${OTHER}`))
  const elsewhere = await ok(outsider.post(`/lessons/${other.id}/questions`, { text: 'Other course' }))
  const isFresh = async () => (await ok(asker.get('/learn'))).questions.find((item) => item.id === first.id).fresh

  const raw = await reader.get(url)
  const list = (await ok(raw)).questions
  const find = (id) => list.find((item) => item.id === id)
  assert.deepEqual([find(first.id).lesson.id, find(second.id).lesson.id, find(elsewhere.id)], [lessons[0], lessons[1], undefined])
  assert.deepEqual([find(first.id).mine, find(first.id).answers.length], [false, 1])
  assert.ok(!raw.raw.toString().includes(asker.phone.slice(3)))
  assert.equal(await isFresh(), true, 'another reader does not count')
  const own = (await ok(asker.get(url))).questions
  assert.deepEqual(own.slice(0, 2).map((item) => item.id), [second.id, first.id], 'the own questions come first')
  assert.equal(await isFresh(), false)

  await ok(staff.post(`/questions/${second.id}/hide`, { hidden: true }))
  const sees = async (person) => (await ok(person.get(url))).questions.some((item) => item.id === second.id)
  assert.deepEqual([await sees(reader), await sees(asker), await sees(staff)], [false, true, true])
  await app.db.query('UPDATE enrollments SET ends_at = $2 WHERE user_id = $1', [await idOf(reader), new Date(Date.now() - 1000)])
  assert.equal((await reader.get(url)).code, 'course_needed')
})

test('a teacher answers only with the permission, and only in the own courses', async () => {
  const teacher = await app.member(admin, 'instructor')
  const [own, other] = await Promise.all([
    ok(buyer.post(`/lessons/${lessons[1]}/questions`, { text: 'Own course' })),
    ok(app.visitor().get(`/courses/${OTHER}`)).then(({ lessons: [first] }) => ok(outsider.post(`/lessons/${first.id}/questions`, { text: 'Other course' }))),
  ])
  const list = async () => (await ok(teacher.get('/questions'))).questions.map((item) => item.id)
  const answer = ({ id }) => teacher.post(`/questions/${id}/answer`, { text: 'Answer' })
  const { teachers } = await ok(staff.get('/manage'))
  const profile = (slug) => teachers.find((item) => item.slug === slug)
  const url = `/manage/teachers/${profile('sample-teacher-a').id}/answering`
  const userId = await idOf(teacher)

  assert.deepEqual([await list(), (await answer(own)).status], [[], 404])
  await ok(staff.post(url, { userId, canAnswer: false }))
  assert.deepEqual([await list(), (await answer(own)).status], [[], 404], 'an account alone is not the permission')
  await ok(staff.post(url, { userId, canAnswer: true }))
  assert.equal((await ok(teacher.get('/me'))).may.answers, true)
  assert.ok((await list()).includes(own.id) && !(await list()).includes(other.id))
  await ok(answer(own))
  assert.equal((await answer(other)).status, 404)
  assert.equal((await teacher.post(`/questions/${own.id}/hide`, { hidden: true })).status, 403)
  const seen = (await ok(buyer.get(`/lessons/${lessons[1]}/questions`))).questions.find((item) => item.id === own.id)
  assert.equal(seen.answers[0].name.en, 'Sample Teacher A')

  assert.equal((await staff.post(`/manage/teachers/${profile('sample-teacher-b').id}/answering`, { userId, canAnswer: true })).code, 'account_used')
  assert.equal((await staff.post(url, { userId: await idOf(buyer), canAnswer: true })).code, 'field_missing')
  await ok(staff.post(url, { userId: '', canAnswer: true }))
  assert.deepEqual([await list(), (await answer(own)).status], [[], 404])
})

// ------------------------------------------------- textbook and materials

test('the textbook: one file for the course, for people who have it', async () => {
  const url = `/courses/${COURSE}/book`
  const files = () => readdir(path.join(app.folder, 'materials')).catch(() => [])
  assert.equal((await buyer.get(url)).status, 404, 'not made yet')
  assert.equal((await buyer.post(`/manage/courses/${COURSE}/book`)).status, 403)
  await ok(staff.post(`/manage/courses/${COURSE}/book`))
  const [first] = await files()
  await ok(staff.post(`/manage/courses/${COURSE}/book`))
  const now = await files()
  assert.ok(now.length === 1 && now[0] !== first, 'the old file is removed')

  const book = await buyer.get(url)
  assert.deepEqual([book.status, book.headers.get('content-type')], [200, 'application/pdf'])
  assert.match(book.headers.get('content-disposition'), /^attachment/)
  assert.equal((await outsider.get(url)).code, 'course_needed')
  assert.equal((await app.visitor().get(url)).status, 401)
  const { html } = printed.at(-1)
  const { workbook, quiz } = SAMPLE_MATERIALS[COURSE]
  assert.ok(html.includes(workbook.units[0].exercises[0].answer), 'exercises come with their answers')
  assert.ok(!html.includes(quiz.questions[0].explanation) && !html.includes(SAMPLE_EXAMS[COURSE].questions[0].question))
  assert.equal((await ok(buyer.get('/learn'))).courses[0].book, true)

  await app.db.query("UPDATE materials SET status = 'rejected' WHERE kind IN ('handout', 'workbook') AND submission_id = (SELECT submission_id FROM lessons WHERE id = $1)", [lessons[0]])
  assert.equal((await staff.post(`/manage/courses/${COURSE}/book`)).code, 'book_empty')
  await ok(buyer.get(url).then((reply) => ({ ...reply, data: {} })))
  await app.db.query("UPDATE materials SET status = 'approved' WHERE submission_id = (SELECT submission_id FROM lessons WHERE id = $1)", [lessons[0]])
})

test('staff are told when the textbook is no longer what would be printed now', async () => {
  const study = async () => (await ok(staff.get(`/manage/courses/${COURSE}/study`))).book.old
  const print = () => ok(staff.post(`/manage/courses/${COURSE}/book`))
  const set = (sql, ...values) => app.db.query(sql, values)
  await print()
  assert.equal(await study(), false)

  // Approved before the book was printed, but on the site only afterwards.
  const { id: work } = await ok(staff.post(`/manage/lessons/${lessons[1]}/work`, { rightsConfirmed: true }))
  await set(
    `INSERT INTO materials (submission_id, kind, version, lang, source, content, status, reviewed_at)
     SELECT $1, 'handout', 1, lang, source, content, 'approved', now() - interval '1 day' FROM materials WHERE kind = 'handout' LIMIT 1`,
    work,
  )
  const materials = async () => (await ok(buyer.get(`/lessons/${lessons[1]}`))).materials.length
  assert.deepEqual([await study(), await materials()], [false, 0], 'approved, but the work on the lesson is not published')
  await set("UPDATE submissions SET status = 'published' WHERE id = $1", work)
  assert.deepEqual([await study(), await materials()], [true, 1], 'a new chapter')
  await print()
  assert.equal(await study(), false)
  await set('UPDATE lessons SET position = 9 WHERE id = $1', lessons[0])
  assert.equal(await study(), true, 'another order')
  await set('UPDATE lessons SET position = 1 WHERE id = $1', lessons[0])
  await set('UPDATE lessons SET live = false WHERE id = $1', lessons[1])
  assert.equal(await study(), true, 'a lesson taken off the site')
  await set('UPDATE lessons SET live = true, submission_id = NULL WHERE id = $1', lessons[1])
})

test('after the period has ended, or the course is no longer sold', async () => {
  const person = await student(COURSE)
  const { id } = await ok(person.post(`/lessons/${lessons[0]}/questions`, { text: 'Late?' }))
  await ok(staff.post(`/questions/${id}/answer`, { text: 'Yes' }))
  const enrolled = 'UPDATE enrollments SET ends_at = $2 WHERE user_id = $1'
  await app.db.query(enrolled, [await idOf(person), new Date(Date.now() - 1000)])
  const { questions } = await ok(person.get('/learn'))
  assert.deepEqual([questions[0].fresh, questions[0].answers], [false, 1], 'nothing is marked as new for ever')
  assert.equal((await ok(person.get(`/courses/${COURSE}`))).exam.open, false)
  assert.equal((await ok(staff.get(`/courses/${COURSE}`))).exam.open, true)
})

test('answers on paper are only for teachers with the permission, with their name on every page', async () => {
  const teacher = await app.member(admin, 'instructor')
  const id = await idOf(teacher)
  const paths = ['book', 'summary', 'quiz', 'exam'].map((kind) => `/library/${COURSE}/${kind}`)
  for (const url of ['/library', ...paths]) {
    assert.equal((await app.visitor().get(url)).status, 401)
    assert.equal((await buyer.get(url)).status, 403)
    assert.equal((await teacher.get(url)).status, 403)
  }
  assert.equal((await teacher.post(`/people/${id}/materials`, { allowed: true })).status, 403)
  assert.equal((await staff.post(`/people/${await idOf(buyer)}/materials`, { allowed: true })).code, 'teachers_only')
  await ok(staff.post(`/people/${id}/materials`, { allowed: true }))
  assert.equal((await ok(teacher.get('/me'))).may.materials, true)
  const { courses } = await ok(teacher.get('/library'))
  assert.equal(courses.length, 3)
  assert.deepEqual(courses[0].kinds, ['book', 'summary', 'quiz', 'exam'])
  for (const url of paths) {
    const reply = await teacher.get(url)
    assert.deepEqual([reply.status, reply.headers.get('content-type')], [200, 'application/pdf'])
    assert.match(printed.at(-1).note, /^Test instructor · 20\d\d-\d\d-\d\d$/)
  }
  assert.ok(printed.at(-1).html.includes(SAMPLE_EXAMS[COURSE].questions[0].explanation))
  assert.equal((await teacher.get(`/lessons/${lessons[1]}/video`)).status, 403, 'no videos')
  assert.equal((await teacher.get(`/courses/${COURSE}/book`)).code, 'course_needed')
  const opened = await app.db.query("SELECT 1 FROM audit_log WHERE action = 'material_opened' AND actor_id = $1", [id])
  assert.equal(opened.length, 4)
  await ok(staff.post(`/people/${id}/materials`, { allowed: false }))
  assert.equal((await teacher.get(paths[3])).status, 403, 'switched off at once')
})

test('the sample student has a test result, a new answer and an open question', async () => {
  const person = app.visitor()
  await ok(person.post('/sample-student'))
  const { tests, questions } = await ok(person.get('/learn'))
  assert.equal(tests.length, 3)
  const korean = tests.find((item) => item.slug === COURSE)
  assert.deepEqual([korean.first.score, korean.best.score], [3, 5])
  assert.deepEqual(questions.map((item) => [item.fresh, item.answers]), [[true, 1], [false, 0]])
})
