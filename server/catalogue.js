import { need } from './http.js'
import { Problem } from './problem.js'
import { EMBED_HOSTS, EXAMS, LANGS, LEVELS, isStaff } from './workflow.js'

const MAX_PHOTO_BYTES = 300 * 1024
// Shorter than an id (36), so the two are never confused in an address.
const MAX_SLUG = 30
const missing = () => new Problem(404, 'not_found')

// Every new teacher starts with these. Staff can rename, add and remove them.
const FIRST_STAGES = [
  ['အခြေခံ', 'Basics', '기초'],
  ['အဆင့်မြှင့်', 'Skills', '실력'],
  ['စာမေးပွဲလေ့ကျင့်', 'Exam practice', '실전'],
]

/** One text in up to three languages. Empty ones are left out, so the site falls back to English. */
export function words(row, field) {
  const [my, en, ko] = LANGS.map((lang) => row[`${field}_${lang}`])
  return { en: en || my || ko || '', ...(my && { my }), ...(ko && { ko }) }
}

export const lessonWords = (row) => words({ title_my: row.title_my, title_en: row.title, title_ko: row.title_ko }, 'title')

/** The lesson to go on with: the one left half-way, or the first that is not done. Null when all are done. */
export function nextLesson(lessons) {
  const left = lessons.filter((lesson) => lesson.ready && !lesson.done)
  const started = left.filter((lesson) => lesson.seconds > 0).sort((a, b) => b.updated_at - a.updated_at)
  return started[0] ?? left[0] ?? null
}

const slugOf = (name, fallback) =>
  name.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, MAX_SLUG - 4).replace(/^-+|-+$/g, '') || fallback

const PHOTO_TYPES = [
  ['image/jpeg', (bytes) => bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff],
  ['image/png', (bytes) => bytes.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'))],
  ['image/webp', (bytes) => bytes.toString('latin1', 0, 4) === 'RIFF' && bytes.toString('latin1', 8, 12) === 'WEBP'],
]
const photoType = (bytes) => PHOTO_TYPES.find(([, test]) => test(bytes))?.[0]

/** A lesson has a recording we can play. */
export const HAS_VIDEO = '(l.video_file_id IS NOT NULL OR l.video_embed IS NOT NULL OR l.sample_video IS NOT NULL)'
/** On the site for everyone. Used with the names c (courses) and t (teachers). */
export const ON_SALE = '(c.live AND coalesce(t.live, false))'

/**
 * A material that people may see: approved, and the work on its lesson is published.
 * A lesson can be on the site before that, so `l.live` alone is not enough. Used with the name m (materials).
 */
export const OPEN_MATERIAL = `(m.status = 'approved' AND EXISTS (SELECT 1 FROM submissions w WHERE w.id = m.submission_id AND w.status = 'published'))`

/** The course has an open material of one of these kinds. */
export const HAS_MATERIAL = (...kinds) => `EXISTS (SELECT 1 FROM lessons l JOIN materials m ON m.submission_id = l.submission_id
  WHERE l.course_slug = c.slug AND l.live AND ${OPEN_MATERIAL} AND m.kind IN (${kinds.map((kind) => `'${kind}'`).join(', ')}))`

/** So a textbook can be made. */
export const HAS_BOOK_PARTS = HAS_MATERIAL('handout', 'workbook')

/** This person bought the course and the period has not ended. The arguments are SQL. */
export const HAS_COURSE = (course, user) =>
  `EXISTS (SELECT 1 FROM enrollments e WHERE e.course_slug = ${course} AND e.user_id = ${user} AND (e.ends_at IS NULL OR e.ends_at > now()))`

/** Nothing was made for this lesson yet: no recording and no material. */
const REMOVABLE = `(submission_id IS NULL OR EXISTS (SELECT 1 FROM submissions s WHERE s.id = lessons.submission_id AND s.status = 'submitted'
  AND NOT EXISTS (SELECT 1 FROM files f WHERE f.submission_id = s.id) AND NOT EXISTS (SELECT 1 FROM materials m WHERE m.submission_id = s.id)))`

const COURSES = `
  SELECT c.*, s.name_my AS stage_my, s.name_en AS stage_en, s.name_ko AS stage_ko,
         t.slug AS teacher_slug, t.name_my, t.name_en, t.name_ko, t.sample, ${ON_SALE} AS on_sale,
         (SELECT count(*)::int FROM lessons l WHERE l.course_slug = c.slug AND l.live) AS lessons,
         (SELECT l.id FROM lessons l WHERE l.course_slug = c.slug AND l.live AND l.is_free AND ${HAS_VIDEO} ORDER BY l.position LIMIT 1) AS taster
  FROM courses c LEFT JOIN teachers t ON t.id = c.teacher_id LEFT JOIN stages s ON s.id = c.stage_id`

const showTeacher = (row) => ({
  slug: row.slug,
  exam: row.exam,
  name: words(row, 'name'),
  headline: words(row, 'headline'),
  sample: row.sample,
  // Changes with every edit, so a new photo is not hidden by an old copy.
  photo: row.has_photo ? `/api/teachers/${row.slug}/photo?v=${new Date(row.updated_at).getTime()}` : null,
})

const showCourse = (row) => ({
  slug: row.slug,
  exam: row.exam,
  level: row.level,
  title: words(row, 'title'),
  intro: words(row, 'intro'),
  stage: words({ stage_my: row.stage_my, stage_en: row.stage_en, stage_ko: row.stage_ko }, 'stage'),
  stageId: row.stage_id,
  teacher: { slug: row.teacher_slug, name: words(row, 'name') },
  lessons: row.lessons,
  days: row.days,
  price: row.price_mmk,
  sample: Boolean(row.sample),
  taster: row.taster,
})

/** Teachers, curriculum and courses: what visitors see, and what staff change. */
export function createCatalogue({ db, audit }) {
  const TEACHER = 'id, slug, exam, name_my, name_en, name_ko, headline_my, headline_en, headline_ko, about_my, about_en, about_ko, photo IS NOT NULL AS has_photo, sample, live, position, updated_at, user_id, can_answer'

  // ------------------------------------------------------------- visitors

  async function catalogue() {
    const [teachers, courses] = await Promise.all([
      db.query(`SELECT ${TEACHER} FROM teachers WHERE live ORDER BY position, created_at`),
      db.query(`${COURSES} WHERE ${ON_SALE} ORDER BY t.position, t.created_at, s.position, c.position, c.slug`),
    ])
    return { teachers: teachers.map(showTeacher), courses: courses.map(showCourse) }
  }

  async function findTeacher(user, slug) {
    const [teacher] = await db.query(`SELECT ${TEACHER} FROM teachers WHERE slug = $1 AND (live OR $2)`, [slug, isStaff(user)])
    if (!teacher) throw missing()
    return teacher
  }

  async function teacherPage({ user, params }) {
    const teacher = await findTeacher(user, params[0])
    const [stages, courses, tasters] = await Promise.all([
      db.query('SELECT * FROM stages WHERE teacher_id = $1 ORDER BY position, name_en', [teacher.id]),
      db.query(`${COURSES} WHERE c.teacher_id = $1 AND c.live ORDER BY c.position, c.slug`, [teacher.id]),
      db.query(
        `SELECT l.id, l.title, l.title_my, l.title_ko, l.video_embed, l.sample_video, l.video_file_id IS NOT NULL AS has_file
         FROM lessons l JOIN courses c ON c.slug = l.course_slug JOIN stages s ON s.id = c.stage_id
         WHERE c.teacher_id = $1 AND c.live AND l.live AND l.is_free AND ${HAS_VIDEO}
         ORDER BY s.position, c.position, c.slug, l.position LIMIT 1`,
        [teacher.id],
      ),
    ])
    const [taster] = tasters
    return {
      teacher: { ...showTeacher(teacher), about: words(teacher, 'about') },
      stages: stages.map((row) => ({ id: row.id, name: words(row, 'name'), note: words(row, 'note') })),
      courses: courses.map(showCourse),
      taster: taster ? { id: taster.id, title: lessonWords(taster), video_embed: taster.video_embed, sample_video: taster.sample_video, has_file: taster.has_file } : null,
      hidden: !teacher.live,
    }
  }

  async function teacherPhoto({ user, params, req, res }) {
    const teacher = await findTeacher(user, params[0])
    const [{ photo }] = await db.query('SELECT photo FROM teachers WHERE id = $1', [teacher.id])
    if (!photo) throw missing()
    const bytes = Buffer.from(photo)
    res.writeHead(200, {
      'Content-Type': photoType(bytes),
      'Content-Length': bytes.length,
      'Cache-Control': teacher.live ? 'public, max-age=86400' : 'private, no-store',
      'Content-Security-Policy': "default-src 'none'; sandbox",
    })
    res.end(req.method === 'HEAD' ? undefined : bytes)
  }

  async function coursePage({ user, params }) {
    const [course] = await db.query(
      `SELECT x.*, ${HAS_COURSE('x.slug', '$2')} AS owned, own.ends_at, own.user_id IS NOT NULL AS had
       FROM (${COURSES} WHERE c.slug = $1) x LEFT JOIN enrollments own ON own.course_slug = x.slug AND own.user_id = $2`,
      [params[0], user?.id ?? null],
    )
    // Someone who has the course keeps it when it is no longer sold.
    if (!course || !(course.on_sale || course.owned || isStaff(user))) throw missing()
    const [lessons, stages, [teacher], [extra]] = await Promise.all([
      db.query(
        `SELECT l.id, l.title, l.title_my, l.title_ko, l.minutes, l.book_page, l.is_free, ${HAS_VIDEO} AS ready,
                coalesce(p.done, false) AS done, coalesce(p.seconds, 0) AS seconds, p.updated_at
         FROM lessons l LEFT JOIN lesson_progress p ON p.lesson_id = l.id AND p.user_id = $2
         WHERE l.course_slug = $1 AND l.live ORDER BY l.position, l.published_at, l.id`,
        [course.slug, user?.id ?? null],
      ),
      db.query('SELECT * FROM stages WHERE teacher_id = $1 ORDER BY position, name_en', [course.teacher_id]),
      db.query(`SELECT ${TEACHER} FROM teachers WHERE id = $1`, [course.teacher_id]),
      db.query(
        `SELECT EXISTS (SELECT 1 FROM course_books WHERE course_slug = $1) AS book,
                (SELECT json_build_object('questions', jsonb_array_length(content->'questions'), 'minutes', minutes) FROM exams WHERE course_slug = $1 AND live) AS exam`,
        [course.slug],
      ),
    ])
    return {
      course: { ...showCourse(course), audience: words(course, 'audience'), goals: words(course, 'goals'), lang: course.lang },
      // The photo of a teacher who is not on the site cannot be opened by visitors.
      teacher: teacher ? showTeacher({ ...teacher, has_photo: teacher.has_photo && (teacher.live || isStaff(user)) }) : null,
      stages: stages.map((row) => ({ id: row.id, name: words(row, 'name') })),
      lessons: lessons.map((row) => ({
        id: row.id,
        title: lessonWords(row),
        minutes: row.minutes,
        page: row.book_page,
        free: row.is_free,
        ready: row.ready,
        open: row.is_free || course.owned || isStaff(user),
        done: row.done,
      })),
      book: extra.book,
      exam: extra.exam && { ...extra.exam, open: course.owned || isStaff(user) },
      owned: course.owned,
      // Bought before, and the period is over.
      ended: course.had && !course.owned,
      endsAt: course.ends_at,
      next: course.owned ? (nextLesson(lessons)?.id ?? null) : null,
      hidden: !course.on_sale,
    }
  }

  // ---------------------------------------------------------------- staff

  async function manage() {
    const [teachers, stages, courses, lessons, accounts] = await Promise.all([
      db.query(`SELECT ${TEACHER} FROM teachers ORDER BY position, created_at`),
      db.query('SELECT * FROM stages ORDER BY position, name_en'),
      db.query('SELECT * FROM courses ORDER BY position, slug'),
      db.query(
        `SELECT id, course_slug, submission_id, title, title_my, title_ko, position, is_free, live, minutes, video_embed, sample_video, ${REMOVABLE} AS removable
         FROM lessons ORDER BY position, published_at, id`,
      ),
      db.query(`SELECT id, display_name AS name, phone FROM users WHERE role = 'instructor' AND active ORDER BY display_name`),
    ])
    return { teachers: teachers.map((row) => ({ ...row, photo: showTeacher(row).photo })), stages, courses, lessons, accounts }
  }

  /** Staff let this teacher answer questions, after a contract. The teacher then uses the account chosen here. */
  const setAnswering = ({ user, params, body }) =>
    db.tx(async (tx) => {
      const chosen = need.text(body, 'userId', 36, { optional: true })
      const [account] = chosen ? await tx.query(`SELECT id FROM users WHERE id::text = $1 AND role = 'instructor'`, [chosen]) : []
      if (chosen && !account) throw new Problem(400, 'field_missing', { field: 'userId' })
      const [used] = account ? await tx.query('SELECT 1 FROM teachers WHERE user_id = $1 AND id <> $2', [account.id, params[0]]) : []
      if (used) throw new Problem(409, 'account_used')
      const canAnswer = Boolean(account) && body.canAnswer === true
      await update(tx, 'teachers', 'id', params[0], { user_id: account?.id ?? null, can_answer: canAnswer })
      await audit(tx, user, 'teacher_answering', params[0], { account: account?.id ?? null, canAnswer })
      return {}
    })

  const courseNames = async () => ({ courses: await db.query('SELECT slug, title_my, title_en, title_ko, live FROM courses ORDER BY live DESC, slug') })

  /** Reads the same text in three languages. Only English can be required. */
  const three = (body, field, max, { required = false } = {}) =>
    Object.fromEntries(
      LANGS.map((lang) => [`${field}_${lang}`, need.text(body, `${field}_${lang}`, max, { optional: !(required && lang === 'en') })]),
    )
  const position = (body) => need.whole(body, 'position', 999) ?? 1

  /** Writes named columns. The names come from this file, never from a request. */
  async function insert(tx, table, values) {
    const names = Object.keys(values)
    const [row] = await tx.query(
      `INSERT INTO ${table} (${names.join(', ')}) VALUES (${names.map((_, i) => `$${i + 1}`).join(', ')}) RETURNING *`,
      Object.values(values),
    )
    return row
  }
  async function update(tx, table, key, id, values) {
    const names = Object.keys(values)
    const [row] = await tx.query(
      `UPDATE ${table} SET ${names.map((name, i) => `${name} = $${i + 2}`).join(', ')} WHERE ${key} = $1 RETURNING *`,
      [id, ...Object.values(values)],
    )
    if (!row) throw missing()
    return row
  }

  async function freeSlug(tx, table, wanted) {
    const taken = new Set((await tx.query(`SELECT slug FROM ${table} WHERE starts_with(slug, $1)`, [wanted])).map((row) => row.slug))
    let slug = wanted
    for (let number = 2; taken.has(slug); number++) slug = `${wanted}-${number}`
    return slug
  }

  const teacherFields = (body) => ({
    exam: need.oneOf(body, 'exam', EXAMS),
    ...three(body, 'name', 80, { required: true }),
    ...three(body, 'headline', 200),
    ...three(body, 'about', 4000),
    live: body.live === true,
    position: position(body),
  })

  const addTeacher = ({ user, body }) =>
    db.tx(async (tx) => {
      const fields = teacherFields(body)
      const teacher = await insert(tx, 'teachers', { slug: await freeSlug(tx, 'teachers', slugOf(fields.name_en, 'teacher')), ...fields })
      for (const [i, [name_my, name_en, name_ko]] of FIRST_STAGES.entries()) {
        await insert(tx, 'stages', { teacher_id: teacher.id, name_my, name_en, name_ko, position: i + 1 })
      }
      await audit(tx, user, 'teacher_added', teacher.id)
      return { id: teacher.id, slug: teacher.slug }
    })

  const saveTeacher = ({ user, params, body }) =>
    db.tx(async (tx) => {
      const { id, slug, live } = await update(tx, 'teachers', 'id', params[0], { ...teacherFields(body), updated_at: new Date() })
      await audit(tx, user, 'teacher_saved', id, { live })
      return { id, slug }
    })

  async function savePhoto({ user, params, body }) {
    const [, data] = /^data:image\/[a-z]+;base64,([A-Za-z0-9+/=]+)$/.exec(String(body.photo)) ?? []
    const bytes = Buffer.from(data ?? '', 'base64')
    // The type is read from the bytes. What the browser calls it does not matter.
    if (!photoType(bytes) || bytes.length > MAX_PHOTO_BYTES) throw new Problem(400, 'photo_wrong')
    return db.tx(async (tx) => {
      await update(tx, 'teachers', 'id', params[0], { photo: bytes, updated_at: new Date() })
      await audit(tx, user, 'teacher_photo', params[0])
      return {}
    })
  }

  const stageFields = (body) => ({
    ...three(body, 'name', 80, { required: true }),
    ...three(body, 'note', 300),
    position: position(body),
  })

  const addStage = ({ user, body }) =>
    db.tx(async (tx) => {
      const [teacher] = await tx.query('SELECT id FROM teachers WHERE id::text = $1', [need.text(body, 'teacherId', 36)])
      if (!teacher) throw missing()
      const { id } = await insert(tx, 'stages', { teacher_id: teacher.id, ...stageFields(body) })
      await audit(tx, user, 'stage_added', id)
      return { id }
    })

  const saveStage = ({ user, params, body }) =>
    db.tx(async (tx) => {
      const { id } = await update(tx, 'stages', 'id', params[0], stageFields(body))
      await audit(tx, user, 'stage_saved', id)
      return { id }
    })

  const removeStage = ({ user, params }) =>
    db.tx(async (tx) => {
      // Locked, so nobody puts a course in it at this moment.
      await tx.query('SELECT 1 FROM stages WHERE id = $1 FOR UPDATE', [params[0]])
      const [used] = await tx.query('SELECT 1 FROM courses WHERE stage_id = $1', [params[0]])
      if (used) throw new Problem(409, 'stage_used')
      await tx.query('DELETE FROM stages WHERE id = $1', [params[0]])
      await audit(tx, user, 'stage_removed', params[0])
      return {}
    })

  /** The stage decides the teacher, so the two can never disagree. */
  async function courseFields(tx, body) {
    const [stage] = await tx.query('SELECT id, teacher_id FROM stages WHERE id::text = $1 FOR KEY SHARE', [need.text(body, 'stageId', 36)])
    if (!stage) throw new Problem(400, 'field_missing', { field: 'stageId' })
    return {
      stage_id: stage.id,
      teacher_id: stage.teacher_id,
      exam: need.oneOf(body, 'exam', EXAMS),
      level: need.oneOf(body, 'level', LEVELS),
      lang: need.oneOf(body, 'lang', LANGS),
      ...three(body, 'title', 160, { required: true }),
      ...three(body, 'intro', 1000),
      ...three(body, 'audience', 1000),
      ...three(body, 'goals', 2000),
      days: need.whole(body, 'days', 3650),
      price_mmk: need.whole(body, 'price', 100_000_000),
      live: body.live === true,
      position: position(body),
    }
  }

  const addCourse = ({ user, body }) =>
    db.tx(async (tx) => {
      const fields = await courseFields(tx, body)
      const { slug } = await insert(tx, 'courses', { slug: await freeSlug(tx, 'courses', slugOf(fields.title_en, 'course')), ...fields })
      await audit(tx, user, 'course_added', slug)
      return { slug }
    })

  const saveCourse = ({ user, params, body }) =>
    db.tx(async (tx) => {
      const { slug, live, price_mmk } = await update(tx, 'courses', 'slug', params[0], await courseFields(tx, body))
      await audit(tx, user, 'course_saved', slug, { live, price: price_mmk })
      return { slug }
    })

  function lessonFields(body) {
    const { title_my, title_en, title_ko } = three(body, 'title', 160, { required: true })
    return {
      title: title_en,
      title_my,
      title_ko,
      minutes: need.whole(body, 'minutes', 600),
      is_free: body.isFree === true,
      position: position(body),
    }
  }

  /**
   * A player link is only for free lessons: anyone who has it can pass it on.
   * Lessons that students pay for get their recording another way.
   */
  function freeVideo(body) {
    const link = need.link(body, 'videoEmbed')
    if (!link) return null
    if (!EMBED_HOSTS.includes(new URL(link).host)) throw new Problem(400, 'embed_host')
    if (body.isFree !== true) throw new Problem(400, 'embed_free_only')
    return link
  }

  const addLesson = ({ user, body }) =>
    db.tx(async (tx) => {
      const [course] = await tx.query('SELECT slug FROM courses WHERE slug = $1', [need.text(body, 'courseSlug', 80)])
      if (!course) throw missing()
      const { id } = await insert(tx, 'lessons', { course_slug: course.slug, ...lessonFields(body), video_embed: freeVideo(body), published_by: user.id })
      await audit(tx, user, 'lesson_added', id)
      return { id }
    })

  const saveLesson = ({ user, params, body }) =>
    db.tx(async (tx) => {
      const [lesson] = await tx.query('SELECT submission_id, video_embed FROM lessons WHERE id = $1 FOR UPDATE', [params[0]])
      if (!lesson) throw missing()
      // A lesson from the production page keeps the recording that was approved there.
      if (lesson.submission_id && lesson.video_embed && body.isFree !== true) throw new Problem(400, 'embed_free_only')
      const video = lesson.submission_id ? {} : { video_embed: freeVideo(body) }
      await update(tx, 'lessons', 'id', params[0], { ...lessonFields(body), ...video })
      await audit(tx, user, 'lesson_saved', params[0])
      return { id: params[0] }
    })

  /** Staff put a bought recording on a listed lesson: this opens its production page. */
  const startWork = ({ user, params, body }) =>
    db.tx(async (tx) => {
      const [lesson] = await tx.query('SELECT * FROM lessons WHERE id = $1 FOR UPDATE', [params[0]])
      if (!lesson) throw missing()
      if (lesson.submission_id) return { id: lesson.submission_id }
      if (body.rightsConfirmed !== true) throw new Problem(400, 'rights_needed')
      const work = await insert(tx, 'submissions', {
        course_slug: lesson.course_slug, title: lesson.title, transcript: '', rights_confirmed: true,
      })
      await update(tx, 'lessons', 'id', lesson.id, { submission_id: work.id })
      await audit(tx, user, 'lesson_submitted', work.id)
      return { id: work.id }
    })

  const removeLesson = ({ user, params }) =>
    db.tx(async (tx) => {
      const [removed] = await tx.query(`DELETE FROM lessons WHERE id = $1 AND ${REMOVABLE} RETURNING title, submission_id`, [params[0]])
      if (!removed) throw new Problem(409, 'lesson_made')
      if (removed.submission_id) await tx.query('DELETE FROM submissions WHERE id = $1', [removed.submission_id])
      await audit(tx, user, 'lesson_removed', params[0], { title: removed.title })
      return {}
    })

  const anyone = null
  const staff = ['staff', 'admin']
  const id = '([0-9a-f-]{36})'
  const slug = '([a-z0-9-]{1,80})'
  return [
    ['GET', '/catalogue', anyone, catalogue],
    ['GET', `/teachers/${slug}`, anyone, teacherPage],
    ['GET', `/teachers/${slug}/photo`, anyone, teacherPhoto],
    ['GET', `/courses/${slug}`, anyone, coursePage],

    ['GET', '/course-names', staff, courseNames],
    ['GET', '/manage', staff, manage],
    ['POST', '/manage/teachers', staff, addTeacher],
    ['POST', `/manage/teachers/${id}`, staff, saveTeacher],
    ['POST', `/manage/teachers/${id}/photo`, staff, savePhoto],
    ['POST', `/manage/teachers/${id}/answering`, staff, setAnswering],
    ['POST', '/manage/stages', staff, addStage],
    ['POST', `/manage/stages/${id}`, staff, saveStage],
    ['POST', `/manage/stages/${id}/remove`, staff, removeStage],
    ['POST', '/manage/courses', staff, addCourse],
    ['POST', `/manage/courses/${slug}`, staff, saveCourse],
    ['POST', '/manage/lessons', staff, addLesson],
    ['POST', `/manage/lessons/${id}`, staff, saveLesson],
    ['POST', `/manage/lessons/${id}/work`, staff, startWork],
    ['POST', `/manage/lessons/${id}/remove`, staff, removeLesson],
  ]
}
