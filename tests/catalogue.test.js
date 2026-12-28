import assert from 'node:assert/strict'
import { access } from 'node:fs/promises'
import { after, before, beforeEach, test } from 'node:test'
import { contentProblems } from '../server/content.js'
import { SAMPLE_MATERIALS } from '../server/sample-materials.js'
import { SAMPLES } from '../server/sample-courses.js'
import { addSamples, removeSamples } from '../server/samples.js'
import { startTestApp } from './helpers.js'

let app, staff, student, instructor, visitor
const JPEG = `data:image/jpeg;base64,${Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4]).toString('base64')}`

before(async () => {
  app = await startTestApp()
  const admin = await app.admin()
  ;[staff, student, instructor] = await Promise.all([
    app.member(admin, 'staff'),
    app.member(admin, 'student', { courseSlug: 'korean-basics' }),
    app.member(admin, 'instructor'),
  ])
  visitor = app.visitor()
})
beforeEach(() => app.db.query('UPDATE teachers SET live = false'))
after(() => app.close())

const ok = async (request) => {
  const reply = await request
  assert.equal(reply.status, 200, `expected 200, got ${reply.status} ${reply.code}`)
  return reply.data
}
const teacherForm = (extra) => ({ exam: 'korean', name_en: 'Daw Test', name_my: 'ဒေါ်စမ်း', live: true, ...extra })
const courseForm = (stageId, extra) => ({ stageId, exam: 'korean', level: 'Beginner', lang: 'my', title_en: 'Test course', live: true, ...extra })

async function newCourse(extra) {
  const teacher = await ok(staff.post('/manage/teachers', teacherForm()))
  const { stages } = await ok(staff.get('/manage'))
  const own = stages.filter((stage) => stage.teacher_id === teacher.id)
  const { slug } = await ok(staff.post('/manage/courses', courseForm(own[0].id, extra)))
  const lesson = async (values) => (await ok(staff.post('/manage/lessons', { courseSlug: slug, title_en: 'Lesson', ...values }))).id
  return { teacher, stages: own, slug, lesson }
}

test('staff build a teacher, a curriculum and a course, and visitors see them', async () => {
  const { teacher, stages, slug, lesson } = await newCourse({ days: '120', price: '', goals_en: 'One\nTwo' })
  assert.equal(stages.length, 3, 'a new teacher starts with three stages')
  await lesson({ title_en: 'Second', position: '2', minutes: '10' })
  await lesson({ title_en: 'First', title_my: 'ပထမ', position: '1', minutes: '12', page: '5', isFree: true, videoEmbed: 'https://www.youtube-nocookie.com/embed/abcdefghijk' })

  const list = await ok(visitor.get('/catalogue'))
  const shown = list.courses.find((item) => item.slug === slug)
  assert.deepEqual([shown.lessons, shown.days, shown.price], [2, 120, null])
  assert.equal(shown.teacher.slug, teacher.slug)
  assert.deepEqual(list.teachers.find((item) => item.slug === teacher.slug).name, { en: 'Daw Test', my: 'ဒေါ်စမ်း' })

  const page = await ok(visitor.get(`/teachers/${teacher.slug}`))
  assert.equal(page.stages.length, 3)
  assert.equal(page.courses[0].stageId, stages[0].id)
  assert.deepEqual(page.taster.title, { en: 'First', my: 'ပထမ' })

  const course = await ok(visitor.get(`/courses/${slug}`))
  assert.deepEqual(course.lessons.map((item) => [item.title.en, item.open, item.ready]), [['First', true, true], ['Second', false, false]])
  assert.equal(course.owned, false)
})

test('a hidden teacher or course cannot be opened by its address, except by staff and by people who have it', async () => {
  const { teacher, stages, slug, lesson } = await newCourse()
  const free = await lesson({ isFree: true, videoEmbed: 'https://www.youtube-nocookie.com/embed/abcdefghijk' })
  const paid = await lesson({ position: 2 })
  assert.equal((await visitor.get(`/lessons/${free}`)).status, 200)
  assert.equal((await visitor.get(`/lessons/${paid}`)).code, 'course_needed')

  const [{ id }] = await app.db.query('SELECT id FROM users WHERE email = $1', [student.email])
  await ok(staff.post(`/people/${id}/courses`, { courseSlug: slug }))
  assert.equal((await ok(student.get(`/courses/${slug}`))).owned, true)

  for (const hide of [
    () => staff.post(`/manage/courses/${slug}`, courseForm(stages[0].id, { live: false })),
    async () => {
      await ok(staff.post(`/manage/courses/${slug}`, courseForm(stages[0].id)))
      return staff.post(`/manage/teachers/${teacher.id}`, teacherForm({ live: false }))
    },
  ]) {
    await ok(hide())
    assert.ok(!(await ok(visitor.get('/catalogue'))).courses.some((item) => item.slug === slug))
    assert.equal((await visitor.get(`/courses/${slug}`)).status, 404)
    assert.equal((await visitor.get(`/lessons/${free}`)).status, 404)
    assert.equal((await ok(staff.get(`/courses/${slug}`))).hidden, true)
    assert.equal((await ok(student.get(`/courses/${slug}`))).owned, true)
    assert.equal((await student.get(`/lessons/${paid}`)).status, 200)
  }
  assert.equal((await visitor.get(`/teachers/${teacher.slug}`)).status, 404)
  assert.equal((await visitor.get(`/teachers/${teacher.slug}/photo`)).status, 404)
})

test('only staff can change the catalogue', async () => {
  const { teacher, slug } = await newCourse()
  for (const who of [visitor, student, instructor]) {
    const status = who === visitor ? 401 : 403
    assert.equal((await who.get('/manage')).status, status)
    assert.equal((await who.post('/manage/teachers', teacherForm())).status, status)
    assert.equal((await who.post(`/manage/teachers/${teacher.id}`, teacherForm())).status, status)
    assert.equal((await who.post(`/manage/courses/${slug}`, {})).status, status)
    assert.equal((await who.post('/manage/lessons', { courseSlug: slug, title_en: 'x' })).status, status)
  }
})

test('wrong input is refused and changes nothing', async () => {
  const { teacher, stages, slug } = await newCourse({ price: '45000' })
  const codes = async (values) => (await staff.post(`/manage/courses/${slug}`, courseForm(stages[0].id, values))).code
  assert.equal(await codes({ title_en: ' ' }), 'field_missing')
  assert.equal(await codes({ price: '-5' }), 'number_wrong')
  assert.equal(await codes({ days: '1.5' }), 'number_wrong')
  assert.equal(await codes({ stageId: 'nothing' }), 'field_missing')
  assert.equal(await codes({ level: 'Expert' }), 'field_missing')
  assert.equal((await ok(visitor.get(`/courses/${slug}`))).course.price, 45000)
  const lesson = { courseSlug: slug, title_en: 'x' }
  assert.equal((await staff.post('/manage/lessons', { ...lesson, isFree: true, videoEmbed: 'https://example.com/x' })).code, 'embed_host')
  assert.equal((await staff.post('/manage/lessons', { ...lesson, videoEmbed: 'https://www.youtube-nocookie.com/embed/x' })).code, 'embed_free_only')
  assert.equal((await staff.post(`/manage/stages/${stages[0].id}/remove`)).code, 'stage_used')
  await ok(staff.post(`/manage/stages/${stages[2].id}/remove`))
  assert.equal((await ok(visitor.get(`/teachers/${teacher.slug}`))).stages.length, 2)
})

test('two teachers with the same name get different addresses, also in Burmese only', async () => {
  const slugs = []
  for (const name_en of ['Same Name', 'Same Name', 'ဒေါ်မေ', 'A'.repeat(80)]) slugs.push((await ok(staff.post('/manage/teachers', teacherForm({ name_en })))).slug)
  assert.deepEqual(slugs.slice(0, 3), ['same-name', 'same-name-2', 'teacher'])
  assert.ok(slugs.every((slug) => slug.length < 36))
})

test('a photo is stored and shown, and other files are refused', async () => {
  const { teacher } = await newCourse()
  const send = (photo) => staff.post(`/manage/teachers/${teacher.id}/photo`, { photo })
  assert.equal((await send('data:image/jpeg;base64,PHNjcmlwdD4=')).code, 'photo_wrong')
  assert.equal((await send(`data:image/jpeg;base64,${Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), Buffer.alloc(400_000)]).toString('base64')}`)).code, 'photo_wrong')
  await ok(send(JPEG))
  const { photo } = (await ok(visitor.get(`/teachers/${teacher.slug}`))).teacher
  const reply = await visitor.get(photo.replace('/api', ''))
  assert.equal(reply.headers.get('content-type'), 'image/jpeg')
  assert.equal(reply.raw.length, 8)
})

test('samples are marked, can be added twice, and leave nothing behind', async () => {
  await addSamples(app.db)
  await addSamples(app.db)
  const list = await ok(visitor.get('/catalogue'))
  const samples = list.teachers.filter((item) => item.sample)
  assert.equal(samples.length, 3)
  assert.ok(list.courses.filter((item) => item.slug.startsWith('sample-')).every((item) => item.sample && item.price > 0))
  assert.equal(list.courses.filter((item) => item.sample).length, 6)
  for (const { slug, courses } of SAMPLES) {
    const { taster } = await ok(visitor.get(`/teachers/${slug}`))
    for (const file of [taster.sample_video, taster.sample_video.replace('.mp4', '.jpg')]) await access(new URL(`../public${file}`, import.meta.url))
    for (const course of courses) {
      const { lessons } = await ok(visitor.get(`/courses/${course.slug}`))
      assert.deepEqual(lessons.map((item) => item.open), [true, false, false])
      for (const [kind, content] of Object.entries(SAMPLE_MATERIALS[course.slug])) assert.deepEqual(contentProblems(kind, content), [])
      assert.deepEqual((await ok(visitor.get(`/lessons/${lessons[0].id}`))).materials.map((item) => item.kind).sort(), ['handout', 'quiz', 'summary', 'workbook'])
    }
  }
  const count = async (table) => (await app.db.query(`SELECT count(*)::int AS n FROM ${table}`))[0].n
  const lessons = await count('lessons')
  assert.equal(await removeSamples(app.db), 3)
  assert.equal(await count('lessons'), lessons - 18)
})

test('a lesson on which work was started by mistake can be removed until something was made for it', async () => {
  const { slug } = await newCourse()
  const add = async () => {
    const { id } = await ok(staff.post('/manage/lessons', { courseSlug: slug, title_en: 'Mistake', minutes: 10, position: 1 }))
    return { id, work: (await ok(staff.post(`/manage/lessons/${id}/work`, { rightsConfirmed: true }))).id }
  }
  const [empty, used] = [await add(), await add()]
  await ok(staff.post(`/submissions/${used.work}/move`, { to: 'in_production' }))
  const { lessons } = await ok(staff.get('/manage'))
  assert.deepEqual([empty, used].map(({ id }) => lessons.find((item) => item.id === id).removable), [true, false])
  assert.equal((await staff.post(`/manage/lessons/${used.id}/remove`, {})).code, 'lesson_made')
  await ok(staff.post(`/manage/lessons/${empty.id}/remove`, {}))
  assert.equal((await staff.get(`/submissions/${empty.work}`)).status, 404)
})
