import assert from 'node:assert/strict'
import { createHash, randomBytes } from 'node:crypto'
import { readdir, rm } from 'node:fs/promises'
import { request } from 'node:http'
import path from 'node:path'
import { after, before, test } from 'node:test'
import { Problem } from '../server/problem.js'
import { SAMPLE, TRANSCRIPT, fakeDraft, makeEmail, makePhone, startTestApp } from './helpers.js'

let app, admin, staff, teacher, student, outsider
let draft = fakeDraft
const VIDEO = Buffer.concat([Buffer.from([0, 0, 0, 24]), Buffer.from('ftypisom'), randomBytes(5000)])

before(async () => {
  app = await startTestApp({ draft: (input) => draft(input) })
  admin = await app.admin()
  ;[staff, teacher, student, outsider] = await Promise.all([
    app.member(admin, 'staff'),
    app.member(admin, 'instructor'),
    app.member(admin, 'student', { courseSlug: 'korean-basics' }),
    app.member(admin, 'student', { courseSlug: 'ged-math' }),
  ])
})
after(() => app.close())

const ok = async (request) => {
  const reply = await request
  assert.equal(reply.status, 200, `expected 200, got ${reply.status} ${reply.code}`)
  return reply.data
}
/** A bought recording on which staff have started work. */
const newLesson = async () => {
  const [{ id }] = await app.db.query(
    `INSERT INTO submissions (course_slug, title, transcript, rights_confirmed)
     VALUES ('korean-basics', 'Hangul', $1, true) RETURNING id`,
    [TRANSCRIPT],
  )
  return id
}
const move = (who, id, to, extra) => who.post(`/submissions/${id}/move`, { to, ...extra })
const latest = async (id, kind) => (await ok(staff.get(`/submissions/${id}`))).materials.find((item) => item.kind === kind)

async function readyLesson({ upload = true } = {}) {
  const id = await newLesson()
  if (upload) await ok(staff.put(`/submissions/${id}/video`, VIDEO, { 'X-File-Name': encodeURIComponent('../../သင်ခန်းစာ.mp4') }))
  await ok(move(staff, id, 'in_production'))
  for (const kind of ['summary', 'handout', 'workbook', 'quiz']) {
    await ok(staff.post(`/submissions/${id}/materials/${kind}/generate`, { lang: 'my' }))
    const { id: material } = await latest(id, kind)
    await ok(staff.post(`/materials/${material}/review`, { status: 'approved' }))
    if (kind !== 'quiz') await ok(staff.post(`/materials/${material}/pdf`))
  }
  await ok(move(staff, id, 'ready'))
  return id
}

test('from application to quiz: the whole path', async () => {
  // Recruitment
  const email = makeEmail()
  await ok(staff.post('/applications', { name: 'Applicant', email, phone: makePhone(), exam: 'korean', experience: 'Two years' }))
  const { applications } = await ok(staff.get('/applications'))
  const application = applications.find((item) => item.email === email)
  const { invite } = await ok(staff.post(`/applications/${application.id}/review`, { status: 'approved' }))
  assert.equal((await staff.post(`/applications/${application.id}/review`, { status: 'rejected' })).code, 'already_done')
  const joined = await app.join(invite.token)
  assert.equal((await ok(joined.get('/me'))).user.role, 'instructor')

  // Production
  const id = await readyLesson()
  await ok(move(staff, id, 'published', { position: 1, isFree: false }))
  const { lesson } = await ok(staff.get(`/submissions/${id}`))

  // Watching
  const page = await ok(student.get(`/lessons/${lesson.id}`))
  assert.equal(page.materials.length, 4)
  const whole = await student.get(`/lessons/${lesson.id}/video`)
  assert.ok(whole.raw.equals(VIDEO))
  const part = await student.get(`/lessons/${lesson.id}/video`, { Range: 'bytes=100-199' })
  assert.equal(part.status, 206)
  assert.ok(part.raw.equals(VIDEO.subarray(100, 200)))
  assert.equal(part.headers.get('content-range'), `bytes 100-199/${VIDEO.length}`)
  const tail = await student.get(`/lessons/${lesson.id}/video`, { Range: 'bytes=-50' })
  assert.ok(tail.raw.equals(VIDEO.subarray(-50)))
  assert.equal((await student.get(`/lessons/${lesson.id}/video`, { Range: 'bytes=999999-' })).status, 416)
  const pdf = await student.get(`/lessons/${lesson.id}/pdf/handout`)
  assert.equal(pdf.headers.get('content-type'), 'application/pdf')

  // Quiz: answers are hidden until sent
  const quiz = page.materials.find((item) => item.kind === 'quiz')
  assert.ok(!/"(answer|explanation|evidence)"/.test(JSON.stringify(quiz)))
  assert.ok(!JSON.stringify(page).includes('Reviewer only note'))
  assert.equal((await student.get(`/lessons/${lesson.id}/pdf/quiz`)).status, 404)
  assert.equal((await student.post(`/lessons/${lesson.id}/quiz`, { answers: [0] })).code, 'answer_all')
  const result = await ok(student.post(`/lessons/${lesson.id}/quiz`, { answers: [0, 1, 2, 3, 1] }))
  assert.deepEqual([result.score, result.total], [4, 5])
  assert.equal((await ok(student.get(`/lessons/${lesson.id}`))).best.score, 4)
  assert.deepEqual((await ok(student.get('/learn'))).quizzes.map((row) => [row.id, row.score, row.total]), [[lesson.id, 4, 5]])

  // Access
  for (const who of [outsider, teacher, app.visitor()]) {
    assert.equal((await who.get(`/lessons/${lesson.id}`)).status, 404)
    assert.equal((await who.get(`/lessons/${lesson.id}/video`)).status, 404)
    assert.equal((await who.get(`/lessons/${lesson.id}/pdf/handout`)).status, 404)
  }

  // Taking it down, and putting it back as a free lesson of a course that is on the site
  const { id: teacherId } = await ok(staff.post('/manage/teachers', { exam: 'korean', name_en: 'Teacher', live: true }))
  const { stages } = await ok(staff.get('/manage'))
  const stageId = stages.find((stage) => stage.teacher_id === teacherId).id
  await ok(staff.post('/manage/courses/korean-basics', { stageId, exam: 'korean', level: 'Beginner', lang: 'my', title_en: 'Korean Basics', live: true }))
  await ok(move(staff, id, 'unpublished'))
  assert.equal((await student.get(`/lessons/${lesson.id}`)).status, 404)
  await ok(move(staff, id, 'published', { isFree: true }))
  assert.equal((await app.visitor().get(`/lessons/${lesson.id}`)).status, 200)
})

test('a lesson that was taken down remembers how it was published', async () => {
  const id = await readyLesson({ upload: false })
  const videoEmbed = 'https://www.youtube-nocookie.com/embed/abcdefghijk'
  await ok(move(staff, id, 'published', { position: 7, isFree: true, videoEmbed }))
  await ok(move(staff, id, 'unpublished'))
  const { lesson } = await ok(staff.get(`/submissions/${id}`))
  assert.deepEqual([lesson.position, lesson.is_free, lesson.video_embed, lesson.live], [7, true, videoEmbed, false])
})

test('an edit that arrives as the lesson is finished is refused, not lost in silence', async (t) => {
  const id = await newLesson()
  const { query } = app.db
  t.after(() => (app.db.query = query))
  app.db.query = async (sql, params) => {
    if (sql.startsWith('UPDATE submissions SET title')) {
      await query("UPDATE submissions SET status = 'ready' WHERE id = $1", [id])
    }
    return query(sql, params)
  }
  assert.equal((await staff.post(`/submissions/${id}`, { title: 'Late', transcript: TRANSCRIPT })).code, 'status_changed')
})

test('files: nothing is left behind when the lesson moved on during an upload', async (t) => {
  const id = await newLesson()
  const { tx } = app.db
  t.after(() => (app.db.tx = tx))
  const count = async () => (await readdir(path.join(app.folder, 'raw-video')).catch(() => [])).length
  const earlier = await count()
  app.db.tx = async (work) => {
    await app.db.query("UPDATE submissions SET status = 'published' WHERE id = $1", [id])
    return tx(work)
  }
  assert.equal((await staff.put(`/submissions/${id}/video`, VIDEO)).code, 'status_changed')
  assert.equal(await count(), earlier)
})

test('two people making the same PDF leave one file', async () => {
  const id = await newLesson()
  await ok(move(staff, id, 'in_production'))
  await ok(staff.post(`/submissions/${id}/materials/summary/generate`, { lang: 'my' }))
  const { id: material } = await latest(id, 'summary')
  await ok(staff.post(`/materials/${material}/review`, { status: 'approved' }))
  const count = async () => (await readdir(path.join(app.folder, 'materials')).catch(() => [])).length
  const earlier = await count()
  await Promise.all([1, 2, 3].map(() => staff.post(`/materials/${material}/pdf`)))
  assert.equal(await count(), earlier + 1)
  assert.ok((await latest(id, 'summary')).pdf_file_id)
})

test('AI: a run cut off by a crash is shown as interrupted, not as running', async () => {
  const id = await newLesson()
  const add = (kind, age) =>
    app.db.query(`INSERT INTO ai_runs (submission_id, kind, status, started_at) VALUES ($1, $2, 'running', now() - $3::interval)`, [id, kind, age])
  await add('quiz', '30 minutes')
  await add('summary', '1 minute')
  const { runs } = await ok(staff.get(`/submissions/${id}`))
  const of = (kind) => runs.find((run) => run.kind === kind)
  assert.deepEqual([of('quiz').status, of('quiz').error_code, of('summary').status], ['failed', 'ai_interrupted', 'running'])
})

test('files: a video over the limit is refused with a reason before it is read', { timeout: 10000 }, async () => {
  const id = await newLesson()
  const code = await new Promise((done, failed) => {
    const headers = { Origin: app.origin, Cookie: staff.cookie(), 'Content-Length': 4 * 1024 ** 3 + 1 }
    const sending = request(`${app.origin}/api/submissions/${id}/video`, { method: 'PUT', headers }, async (reply) => {
      const parts = []
      for await (const part of reply) parts.push(part)
      sending.destroy()
      done(JSON.parse(Buffer.concat(parts)).error.code)
    })
    sending.on('error', failed)
    sending.write('x')
  })
  assert.equal(code, 'file_large')
})

test('files: stored under random names, with their real checksum', async () => {
  const id = await newLesson()
  const { id: fileId } = await ok(staff.put(`/submissions/${id}/video`, VIDEO, { 'X-File-Name': '..%2F..%2Fevil.mp4' }))
  assert.ok((await readdir(path.join(app.folder, 'raw-video'))).includes(fileId))
  const [row] = await app.db.query('SELECT * FROM files WHERE id = $1', [fileId])
  assert.equal(row.sha256, createHash('sha256').update(VIDEO).digest('hex'))
  assert.equal(Number(row.bytes), VIDEO.length)
  assert.equal((await staff.get(`/files/${fileId}`)).status, 200)
  for (const who of [teacher, student]) assert.equal((await who.get(`/files/${fileId}`)).status, 403)
})

test('files: something that is not a video is refused and removed', async () => {
  const id = await newLesson()
  const count = async () => (await readdir(path.join(app.folder, 'raw-video')).catch(() => [])).length
  const earlier = await count()
  for (const bad of [Buffer.from('<html><script>alert(1)</script></html>'), Buffer.from('%PDF-1.7')]) {
    assert.equal((await staff.put(`/submissions/${id}/video`, bad)).code, 'file_type')
  }
  assert.equal(await count(), earlier)
})

test('production is for staff only', async () => {
  const id = await newLesson()
  for (const who of [teacher, student]) {
    assert.equal((await who.get('/submissions')).status, 403)
    assert.equal((await who.get(`/submissions/${id}`)).status, 403)
    assert.equal((await who.put(`/submissions/${id}/video`, VIDEO)).status, 403)
    assert.equal((await move(who, id, 'in_production')).status, 403)
    assert.equal((await who.post(`/submissions/${id}/materials/quiz/generate`, { lang: 'my' })).status, 403)
  }
})

test('status: moves that are not in the table are refused', async () => {
  const id = await newLesson()
  for (const to of ['ready', 'published', 'unpublished', 'nonsense', 'submitted']) {
    assert.equal((await move(staff, id, to)).code, 'move_refused')
  }
  await ok(staff.post(`/submissions/${id}`, { title: 'New title', transcript: TRANSCRIPT }))
  await app.db.query("UPDATE submissions SET status = 'ready' WHERE id = $1", [id])
  assert.equal((await staff.post(`/submissions/${id}`, { title: 'Late', transcript: TRANSCRIPT })).code, 'status_changed')
})

test('nothing is ready until all four materials are approved with their PDFs', async () => {
  const id = await newLesson()
  await ok(move(staff, id, 'in_production'))
  const left = await move(staff, id, 'ready')
  assert.deepEqual([left.code, left.data.error.kinds.length], ['materials_left', 4])
  assert.equal((await ok(staff.get(`/submissions/${id}`))).submission.status, 'in_production', 'a refused move changes nothing')
  for (const kind of ['summary', 'handout', 'workbook', 'quiz']) {
    await ok(staff.post(`/submissions/${id}/materials/${kind}`, { lang: 'my', content: SAMPLE[kind] }))
    const material = await latest(id, kind)
    assert.equal(material.source, 'staff')
    if (kind === 'summary') assert.equal((await staff.post(`/materials/${material.id}/pdf`)).code, 'approve_first')
    await ok(staff.post(`/materials/${material.id}/review`, { status: 'approved' }))
  }
  assert.equal((await move(staff, id, 'ready')).code, 'pdf_left')
})

test('an edit makes a new draft, and old versions cannot be approved', async () => {
  const id = await newLesson()
  await ok(move(staff, id, 'in_production'))
  await ok(staff.post(`/submissions/${id}/materials/summary/generate`, { lang: 'my' }))
  const first = await latest(id, 'summary')
  await ok(staff.post(`/submissions/${id}/materials/summary`, { lang: 'my', content: { ...SAMPLE.summary, title: 'Edited' } }))
  const second = await latest(id, 'summary')
  assert.deepEqual([second.version, second.status, second.content.title], [2, 'draft', 'Edited'])
  assert.equal((await staff.post(`/materials/${first.id}/review`, { status: 'approved' })).code, 'already_done')
  const [stored] = await app.db.query('SELECT content FROM materials WHERE id = $1', [first.id])
  assert.equal(stored.content.title, SAMPLE.summary.title)
  const bad = await staff.post(`/submissions/${id}/materials/quiz`, { lang: 'my', content: { ...SAMPLE.quiz, questions: [] } })
  assert.equal(bad.code, 'content_wrong')
})

test('AI: failures leave the lesson as it was and say why', async (t) => {
  t.after(() => (draft = fakeDraft))
  const id = await newLesson()
  await ok(move(staff, id, 'in_production'))
  const run = () => staff.post(`/submissions/${id}/materials/quiz/generate`, { lang: 'my' })

  draft = async () => { throw new Problem(503, 'ai_not_connected') }
  assert.equal((await run()).code, 'ai_not_connected')
  draft = async () => ({ content: { title: 'half' }, model: 'x' })
  assert.equal((await run()).code, 'ai_bad_output')
  assert.equal(await latest(id, 'quiz'), undefined)

  let release
  draft = (input) => new Promise((done) => (release = () => done(fakeDraft(input))))
  const first = run()
  while (!release) await new Promise((done) => setTimeout(done, 5))
  assert.equal((await run()).code, 'ai_running', 'two people cannot pay for the same draft')
  release()
  await ok(first)
})

test('AI: a quotation that is not in the transcript is flagged', async (t) => {
  t.after(() => (draft = fakeDraft))
  const id = await newLesson()
  await ok(move(staff, id, 'in_production'))
  draft = async (input) => {
    const result = await fakeDraft(input)
    result.content.questions[2].evidence = 'The teacher never said this sentence.'
    return result
  }
  await ok(staff.post(`/submissions/${id}/materials/quiz/generate`, { lang: 'my' }))
  assert.deepEqual((await latest(id, 'quiz')).warnings, [{ code: 'evidence_missing', question: 3 }])
})

test('AI: it receives the lesson and nothing about people', async (t) => {
  t.after(() => (draft = fakeDraft))
  const id = await newLesson()
  await ok(move(staff, id, 'in_production'))
  let seen
  draft = (input) => ((seen = JSON.stringify(input)), fakeDraft(input))
  await ok(staff.post(`/submissions/${id}/materials/summary/generate`, { lang: 'my' }))
  assert.deepEqual(Object.keys(JSON.parse(seen)).sort(), ['course', 'kind', 'lang', 'title', 'transcript'])
})

test('publishing needs a video, and only from hosts we allow', async () => {
  const id = await readyLesson({ upload: false })
  assert.equal((await move(staff, id, 'published')).code, 'video_missing')
  assert.equal((await move(staff, id, 'published', { videoEmbed: 'https://evil.example/player' })).code, 'embed_host')
  const videoEmbed = 'https://www.youtube-nocookie.com/embed/abcdefghijk'
  // Anyone with the link can watch it, so it is never used for a paid lesson.
  assert.equal((await move(staff, id, 'published', { videoEmbed })).code, 'embed_free_only')
  await ok(move(staff, id, 'published', { videoEmbed, isFree: true }))
})

test('a recording that was replaced leaves no unused copy, and the lesson shows the new one', async () => {
  const id = await readyLesson()
  await ok(move(staff, id, 'published', { position: 1, isFree: false }))
  const copies = () => app.db.query("SELECT id FROM files WHERE submission_id = $1 AND area = 'published-video'", [id])
  const [first] = await copies()
  await ok(move(staff, id, 'unpublished'))
  const other = Buffer.concat([VIDEO, Buffer.from('longer')])
  await ok(staff.put(`/submissions/${id}/video`, other))
  await ok(move(staff, id, 'published', { position: 1, isFree: false }))
  const left = await copies()
  assert.equal(left.length, 1)
  assert.notEqual(left[0].id, first.id)
  assert.ok(!(await readdir(path.join(app.folder, 'published-video'))).includes(first.id))
  const { lesson } = await ok(staff.get(`/submissions/${id}`))
  assert.ok((await student.get(`/lessons/${lesson.id}/video`)).raw.equals(other))
  // Taking it down and publishing the same recording again keeps the copy.
  await ok(move(staff, id, 'unpublished'))
  await ok(move(staff, id, 'published', { position: 1, isFree: false }))
  assert.deepEqual(await copies(), left)
})

test('files: one that is missing on the disk is answered, not cut off', async () => {
  const id = await newLesson()
  const { id: fileId } = await ok(staff.put(`/submissions/${id}/video`, VIDEO))
  await rm(path.join(app.folder, 'raw-video', fileId))
  assert.equal((await staff.get(`/files/${fileId}`)).code, 'not_found')
})
