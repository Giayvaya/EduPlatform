import assert from 'node:assert/strict'
import { createHash, randomBytes } from 'node:crypto'
import { readdir } from 'node:fs/promises'
import path from 'node:path'
import { after, before, test } from 'node:test'
import { Problem } from '../server/problem.js'
import { SAMPLE, TRANSCRIPT, fakeDraft, makePhone, startTestApp } from './helpers.js'

let app, admin, staff, teacher, otherTeacher, student, outsider
let draft = fakeDraft
const VIDEO = Buffer.concat([Buffer.from([0, 0, 0, 24]), Buffer.from('ftypisom'), randomBytes(5000)])

before(async () => {
  app = await startTestApp({ draft: (input) => draft(input) })
  admin = await app.admin()
  ;[staff, teacher, otherTeacher, student, outsider] = await Promise.all([
    app.member(admin, 'staff'),
    app.member(admin, 'instructor'),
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
const form = (extra) => ({ courseSlug: 'korean-basics', title: 'Hangul', transcript: TRANSCRIPT, rightsConfirmed: true, ...extra })
const newLesson = async () => (await ok(teacher.post('/submissions', form()))).id
const move = (who, id, to, extra) => who.post(`/submissions/${id}/move`, { to, ...extra })
const latest = async (id, kind) => (await ok(staff.get(`/submissions/${id}`))).materials.find((item) => item.kind === kind)

async function readyLesson({ upload = true } = {}) {
  const id = await newLesson()
  if (upload) await ok(teacher.put(`/submissions/${id}/video`, VIDEO, { 'X-File-Name': encodeURIComponent('../../သင်ခန်းစာ.mp4') }))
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
  const phone = makePhone()
  await ok(staff.post('/applications', { name: 'Applicant', phone, exam: 'korean', experience: 'Two years' }))
  const { applications } = await ok(staff.get('/applications'))
  const application = applications.find((item) => item.phone === phone)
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
  assert.equal((await ok(student.get('/learn'))).courses[0].practised, 1)

  // Access
  for (const who of [outsider, otherTeacher, app.visitor()]) {
    assert.equal((await who.get(`/lessons/${lesson.id}`)).status, 404)
    assert.equal((await who.get(`/lessons/${lesson.id}/video`)).status, 404)
    assert.equal((await who.get(`/lessons/${lesson.id}/pdf/handout`)).status, 404)
  }

  // Taking it down, and putting it back as a free lesson
  await ok(move(staff, id, 'unpublished'))
  assert.equal((await student.get(`/lessons/${lesson.id}`)).status, 404)
  await ok(move(staff, id, 'published', { isFree: true }))
  assert.equal((await app.visitor().get(`/lessons/${lesson.id}`)).status, 200)
})

test('files: stored under random names, with their real checksum', async () => {
  const id = await newLesson()
  const { id: fileId } = await ok(teacher.put(`/submissions/${id}/video`, VIDEO, { 'X-File-Name': '..%2F..%2Fevil.mp4' }))
  assert.ok((await readdir(path.join(app.folder, 'raw-video'))).includes(fileId))
  const [row] = await app.db.query('SELECT * FROM files WHERE id = $1', [fileId])
  assert.equal(row.sha256, createHash('sha256').update(VIDEO).digest('hex'))
  assert.equal(Number(row.bytes), VIDEO.length)
  assert.equal((await teacher.get(`/files/${fileId}`)).status, 200)
  for (const who of [otherTeacher]) assert.equal((await who.get(`/files/${fileId}`)).status, 404)
  assert.equal((await student.get(`/files/${fileId}`)).status, 403)
})

test('files: something that is not a video is refused and removed', async () => {
  const id = await newLesson()
  const count = async () => (await readdir(path.join(app.folder, 'raw-video')).catch(() => [])).length
  const earlier = await count()
  for (const bad of [Buffer.from('<html><script>alert(1)</script></html>'), Buffer.from('%PDF-1.7')]) {
    assert.equal((await teacher.put(`/submissions/${id}/video`, bad)).code, 'file_type')
  }
  assert.equal(await count(), earlier)
})

test('an instructor sees only their own lessons and cannot publish', async () => {
  const id = await newLesson()
  assert.equal((await otherTeacher.get(`/submissions/${id}`)).status, 404)
  assert.equal((await otherTeacher.put(`/submissions/${id}/video`, VIDEO)).status, 404)
  const mine = await ok(otherTeacher.get('/submissions'))
  assert.ok(!mine.submissions.some((item) => item.id === id))
  assert.equal((await move(teacher, id, 'in_production')).status, 403)
  assert.equal((await teacher.post(`/submissions/${id}/materials/quiz/generate`, { lang: 'my' })).status, 403)
  assert.equal((await teacher.post('/submissions', form({ rightsConfirmed: false }))).code, 'rights_needed')
})

test('status: moves that are not in the table are refused', async () => {
  const id = await newLesson()
  for (const to of ['ready', 'published', 'unpublished', 'nonsense', 'submitted']) {
    assert.equal((await move(staff, id, to)).code, 'move_refused')
  }
  assert.equal((await move(staff, id, 'changes_requested')).code, 'field_missing', 'a reason is needed')
  await ok(move(staff, id, 'changes_requested', { note: 'Please speak louder' }))
  assert.equal((await ok(teacher.get(`/submissions/${id}`))).submission.staff_note, 'Please speak louder')
  await ok(teacher.post(`/submissions/${id}`, { title: 'New title', transcript: TRANSCRIPT }))
  await ok(move(teacher, id, 'submitted'))
  await ok(move(staff, id, 'in_production'))
  assert.equal((await teacher.post(`/submissions/${id}`, { title: 'Late', transcript: TRANSCRIPT })).code, 'status_changed')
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

test('AI: it never receives the instructor name or phone number', async (t) => {
  t.after(() => (draft = fakeDraft))
  const id = await newLesson()
  await ok(move(staff, id, 'in_production'))
  let seen
  draft = (input) => ((seen = JSON.stringify(input)), fakeDraft(input))
  await ok(staff.post(`/submissions/${id}/materials/summary/generate`, { lang: 'my' }))
  assert.ok(!seen.includes(teacher.phone) && !seen.includes('Test instructor'))
})

test('publishing needs a video, and only from hosts we allow', async () => {
  const id = await readyLesson({ upload: false })
  assert.equal((await move(staff, id, 'published')).code, 'video_missing')
  assert.equal((await move(staff, id, 'published', { videoEmbed: 'https://evil.example/player' })).code, 'embed_host')
  await ok(move(staff, id, 'published', { videoEmbed: 'https://www.youtube-nocookie.com/embed/abcdefghijk' }))
})
