import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { SAMPLES } from '../server/sample-courses.js'
import { SAMPLE_EXAMS, SAMPLE_MATERIALS } from '../server/sample-materials.js'
import { addSamples } from '../server/samples.js'
import { answer } from '../src/lib/demo.js'
import { startTestApp } from './helpers.js'

/** The site without a database answers itself. What it says must fit the same screens as the server's answers. */
const COURSE = 'sample-topik-1'
let app, student, visitor

before(async () => {
  app = await startTestApp()
  await addSamples(app.db)
  student = await app.member(await app.admin(), 'student', { courseSlug: 'ged-math' })
  visitor = app.visitor()
})
after(() => app.close())

const server = async (person, url, body) => {
  const reply = await (body === undefined ? person.get(url) : person.post(url, body))
  assert.equal(reply.status, 200, `${url}: ${reply.status} ${reply.code}`)
  return reply.data
}
/** The names and types in an answer. Of a list only the first entry counts. */
const shape = (value) => {
  if (Array.isArray(value)) return value.length ? [shape(value[0])] : []
  if (value && typeof value === 'object') return Object.fromEntries(Object.keys(value).sort().map((key) => [key, shape(value[key])]))
  return value === null ? 'null' : typeof value
}
const refused = (url, body, code) => assert.rejects(answer(url, body), (error) => error.code === code)

test('visitors see the same catalogue, teacher, course and free lesson as from the server', async () => {
  const [real, demo] = [await server(visitor, '/catalogue'), await answer('/catalogue')]
  assert.deepEqual(shape(demo), shape(real))
  const facts = (list) => list.courses.map(({ slug, exam, level, title, price, days, lessons, stage }) => ({ slug, exam, level, title, price, days, lessons, stage }))
  assert.deepEqual(facts(demo), facts(real))
  assert.equal(demo.courses.length, 6)
  assert.ok(demo.courses.every((course) => course.price > 0))
  for (const { slug } of SAMPLES) assert.deepEqual(shape(await answer(`/teachers/${slug}`)), shape(await server(visitor, `/teachers/${slug}`)))
  for (const { slug } of demo.courses) {
    const [there, here] = [await server(visitor, `/courses/${slug}`), await answer(`/courses/${slug}`)]
    assert.deepEqual(shape(here), shape(there))
    assert.deepEqual(here.lessons.map((lesson) => lesson.open), [true, false, false])
    assert.deepEqual(shape(await answer(`/lessons/${here.lessons[0].id}`)), shape(await server(visitor, `/lessons/${there.lessons[0].id}`)))
    await refused(`/lessons/${here.lessons[1].id}`, undefined, 'course_needed')
  }
})

test('the example student buys every course with every method, and studies as on the server', async () => {
  await refused('/learn', undefined, 'login_needed')
  await refused(`/courses/${COURSE}/buy`, { method: 'visa' }, 'login_needed')
  await answer('/sample-student', {})
  assert.deepEqual(shape(await answer('/me')), shape(await server(student, '/me')))
  await refused(`/courses/${COURSE}/buy`, { method: 'cash' }, 'field_missing')
  const { courses } = await answer('/catalogue')
  const methods = ['visa', 'mastercard', 'mpu', 'kbzpay', 'visa', 'mpu']
  for (const [index, { slug }] of courses.entries()) await answer(`/courses/${slug}/buy`, { method: methods[index] })
  await refused(`/courses/${COURSE}/buy`, { method: 'visa' }, 'already_yours')
  await server(student, `/courses/${COURSE}/buy`, { method: 'visa' })
  const bought = (await answer('/learn')).purchases
  assert.deepEqual(bought.map(({ slug, amount, paidWith }) => [slug, amount, paidWith]).reverse(), courses.map(({ slug, price }, index) => [slug, price, methods[index]]))
  assert.equal(new Set(bought.map((row) => row.id)).size, 6)

  // The same steps in both places: watch, note, quiz, test, question.
  const right = SAMPLE_MATERIALS[COURSE].quiz.questions.map((question) => question.answer)
  const key = SAMPLE_EXAMS[COURSE].questions.map((question) => question.answer)
  const both = async (step) => {
    const [there, here] = [await step((url, body) => server(student, url, body)), await step(answer)]
    assert.deepEqual(shape(here), shape(there))
    return here
  }
  const ids = async (ask) => (await ask(`/courses/${COURSE}`)).lessons.map((lesson) => lesson.id)
  await both((ask) => ask(`/courses/${COURSE}`))
  await both(async (ask) => ask(`/lessons/${(await ids(ask))[1]}/play`, {}))
  await both(async (ask) => ask(`/lessons/${(await ids(ask))[1]}/progress`, { seconds: 4 }))
  await both(async (ask) => ask(`/lessons/${(await ids(ask))[0]}/progress`, { done: true }))
  await both(async (ask) => ask(`/lessons/${(await ids(ask))[0]}/note`, { text: 'mine' }))
  const marked = await both(async (ask) => ask(`/lessons/${(await ids(ask))[0]}/quiz`, { answers: right }))
  assert.equal(marked.score, 5)
  await both(async (ask) => ask(`/lessons/${(await ids(ask))[0]}`))
  await both((ask) => ask(`/courses/${COURSE}/exam`))
  const attempt = await both((ask) => ask(`/courses/${COURSE}/exam`, {}))
  assert.ok(!JSON.stringify(attempt).includes('explanation'), 'the answers are not sent with the questions')
  assert.equal((await answer(`/courses/${COURSE}/exam`, {})).id, attempt.id, 'one test at a time')
  await both((ask) => ask(`/courses/${COURSE}/exam`))
  const paper = await both(async (ask) => {
    const { id } = await ask(`/courses/${COURSE}/exam`, {})
    await ask(`/exam-attempts/${id}/answers`, { answers: key })
    return ask(`/exam-attempts/${id}/submit`, { answers: key })
  })
  assert.deepEqual([paper.score, paper.passed], [5, true])
  await both((ask) => ask(`/courses/${COURSE}/exam`))
  await both(async (ask) => ask(`/lessons/${(await ids(ask))[0]}/questions`, { text: 'why?' }))
  const { questions } = await both(async (ask) => ask(`/lessons/${(await ids(ask))[0]}/questions`))
  await both((ask) => ask(`/courses/${COURSE}/questions`))

  const own = await answer('/learn')
  const real = await server(student, '/learn')
  const mine = own.courses.findIndex((course) => course.slug === COURSE)
  assert.deepEqual([own.courses[mine].done, own.courses[mine].next.seconds, own.courses[mine].next.title.en], [1, 4, 'Reading notices and signs'])
  const same = (data) => ({
    ...shape(data),
    courses: shape(data.courses.find((course) => course.slug === COURSE)),
    tests: shape(data.tests.find((row) => row.slug === COURSE)),
    purchases: shape(data.purchases.find((row) => row.slug === COURSE)),
  })
  // The server has a printed textbook or PDF only when staff made one, and so has the demo none.
  assert.deepEqual(same(own), same(real))

  await answer(`/questions/${questions[0].id}`, { text: 'changed' })
  assert.equal((await answer(`/courses/${COURSE}/questions`)).questions[0].text, 'changed')
  await answer(`/questions/${questions[0].id}/remove`, {})
  assert.equal((await answer(`/courses/${COURSE}/questions`)).questions.length, 0)

  // Accounts of real people stay closed, and signing out forgets everything.
  await refused('/login', { email: 'kyaw@example.com', password: 'x' }, 'trial_only')
  await refused('/manage', undefined, 'not_open')
  await answer('/logout', {})
  assert.equal((await answer('/me')).user, null)
  await answer('/sample-student', {})
  assert.equal((await answer('/learn')).courses.length, 0)
})

test('without a server, registering can be tried to the end, and the password is not kept', async () => {
  await answer('/logout', {})
  const form = { name: ' Su Su ', email: 'Su@Example.com', password: 'a quiet morning', phone: '09 123 456 789', birthDate: '2001-02-03', acceptTerms: true, acceptPrivacy: true }
  await refused('/register', { ...form, name: '' }, 'field_missing')
  await refused('/register', { ...form, password: 'short' }, 'password_short')
  await refused('/register/confirm', { id: 'demo', code: '123456' }, 'code_expired')
  const { demo } = await answer('/register', form)
  await refused('/register/confirm', { id: 'demo', code: '000000' }, 'code_wrong')
  assert.equal((await answer('/me')).user, null)
  assert.equal((await answer('/register/confirm', { id: 'demo', code: demo })).user.name, 'Su Su')
  assert.equal((await answer('/me')).user.name, 'Su Su')
  assert.deepEqual(await answer('/account'), { email: 'su@example.com', name: 'Su Su', phone: '+959123456789', birthDate: '2001-02-03' })
  await answer('/account', { name: 'Su', phone: '' })
  assert.deepEqual([(await answer('/me')).user.name, (await answer('/account')).phone], ['Su', ''])

  await answer('/logout', {})
  await refused('/password/forgot', { email: 'su' }, 'email_wrong')
  const asked = await answer('/password/forgot', { email: 'su@example.com' })
  await refused('/password/reset', { id: asked.id, code: '1', password: 'a quiet morning' }, 'code_wrong')
  assert.equal((await answer('/password/reset', { id: asked.id, code: asked.demo, password: 'a quiet morning' })).user.name, 'Kyle')
  await answer('/logout', {})
})
