import { HAS_COURSE, ON_SALE, words } from './catalogue.js'
import { contentProblems, forStudent } from './content.js'
import { need } from './http.js'
import { Problem } from './problem.js'
import { STAFF, isStaff } from './workflow.js'

const missing = () => new Problem(404, 'not_found')
// The last answers travel after the clock has stopped on the screen.
const LATE = `ends_at + interval '15 seconds' < now()`

const passed = ({ score, total, pass_percent }) => score * 100 >= pass_percent * total
const shown = (row) => row && { score: row.score, total: row.total, passed: passed(row), at: row.finished_at }

/** The first and the best of the finished attempts, oldest first. The first one was taken without knowing the answers. */
export function results(attempts) {
  const best = attempts.reduce((top, row) => (!top || row.score / row.total > top.score / top.total ? row : top), null)
  return { count: attempts.length, first: shown(attempts[0]) ?? null, best: shown(best) }
}

/** The test at the end of a course. */
export function createExams({ db, audit }) {
  const finish = async (tx, attempt, answers) => {
    const score = attempt.content.questions.filter((question, i) => question.answer === answers[i]).length
    const [done] = await tx.query(
      `UPDATE exam_attempts SET answers = $2, score = $3, finished_at = least(now(), ends_at)
       WHERE id = $1 AND finished_at IS NULL RETURNING *`,
      [attempt.id, JSON.stringify(answers), score],
    )
    return done
  }

  /** Marks the tests whose time ran out, with the answers that were saved until then. */
  async function closeLate(tx, userId) {
    const late = await tx.query(`SELECT * FROM exam_attempts WHERE user_id = $1 AND finished_at IS NULL AND ${LATE}`, [userId])
    for (const attempt of late) await finish(tx, attempt, attempt.answers)
  }

  async function openExam(tx, user, slug) {
    const [found] = await tx.query(
      `SELECT c.slug, c.title_my, c.title_en, c.title_ko, coalesce(${ON_SALE}, false) AS on_sale, ${HAS_COURSE('c.slug', '$2')} AS owned,
              x.content, x.minutes, x.pass_percent, x.live
       FROM courses c LEFT JOIN teachers t ON t.id = c.teacher_id LEFT JOIN exams x ON x.course_slug = c.slug WHERE c.slug = $1`,
      [slug, user.id],
    )
    if (!found) throw missing()
    if (!found.owned && !isStaff(user)) throw found.on_sale ? new Problem(403, 'course_needed', { course: slug }) : missing()
    if (!found.content || !(found.live || isStaff(user))) throw missing()
    return found
  }

  const running = async (tx, userId, slug) => {
    const [row] = await tx.query(
      `SELECT *, greatest(0, extract(epoch FROM ends_at - now()))::int AS seconds FROM exam_attempts
       WHERE user_id = $1 AND course_slug = $2 AND finished_at IS NULL`,
      [userId, slug],
    )
    return row && { id: row.id, seconds: row.seconds, answers: row.answers, questions: forStudent('exam', row.content).questions }
  }

  const finished = (userId, slug) =>
    db.query(
      `SELECT score, total, pass_percent, finished_at FROM exam_attempts
       WHERE user_id = $1 AND course_slug = $2 AND finished_at IS NOT NULL ORDER BY started_at`,
      [userId, slug],
    )

  async function show({ user, params }) {
    await closeLate(db, user.id)
    const exam = await openExam(db, user, params[0])
    return {
      course: { slug: exam.slug, title: words(exam, 'title'), owned: exam.owned },
      exam: { title: exam.content.title, questions: exam.content.questions.length, minutes: exam.minutes, passPercent: exam.pass_percent },
      open: (await running(db, user.id, exam.slug)) ?? null,
      results: results(await finished(user.id, exam.slug)),
    }
  }

  const start = ({ user, params }) =>
    db.tx(async (tx) => {
      // One at a time, so pressing the button twice starts one test.
      await tx.query('SELECT 1 FROM users WHERE id = $1 FOR UPDATE', [user.id])
      await closeLate(tx, user.id)
      const { slug, content, minutes, pass_percent } = await openExam(tx, user, params[0])
      const open = await running(tx, user.id, slug)
      if (open) return open
      const total = content.questions.length
      await tx.query(
        `INSERT INTO exam_attempts (user_id, course_slug, content, pass_percent, answers, total, ends_at)
         VALUES ($1, $2, $3, $4, $5, $6, now() + make_interval(mins => $7::int))`,
        [user.id, slug, JSON.stringify(content), pass_percent, JSON.stringify(Array(total).fill(null)), total, minutes],
      )
      return running(tx, user.id, slug)
    })

  function answersFor(attempt, answers) {
    const right = Array.isArray(answers) && answers.length === attempt.total && answers.every((item) => item === null || [0, 1, 2, 3].includes(item))
    if (!right) throw new Problem(400, 'bad_request')
    return answers
  }

  async function ownAttempt(tx, user, id, lock = '') {
    const [attempt] = await tx.query(`SELECT *, ${LATE} AS late FROM exam_attempts WHERE id = $1 AND user_id = $2 ${lock}`, [id, user.id])
    if (!attempt) throw missing()
    return attempt
  }

  async function save({ user, params, body }) {
    const attempt = await ownAttempt(db, user, params[0])
    const [saved] = await db.query(
      `UPDATE exam_attempts SET answers = $2 WHERE id = $1 AND finished_at IS NULL AND NOT (${LATE}) RETURNING id`,
      [attempt.id, JSON.stringify(answersFor(attempt, body.answers))],
    )
    if (!saved) throw new Problem(409, 'exam_over')
    return {}
  }

  const submit = ({ user, params, body }) =>
    db.tx(async (tx) => {
      const attempt = await ownAttempt(tx, user, params[0], 'FOR UPDATE')
      if (attempt.finished_at) return paper(attempt)
      return paper(await finish(tx, attempt, attempt.late ? attempt.answers : answersFor(attempt, body.answers)))
    })

  /** A finished test with its answers. */
  const paper = (attempt) => ({
    ...shown(attempt),
    questions: attempt.content.questions.map((question, i) => ({ ...question, chosen: attempt.answers[i] })),
  })

  const saveExam = ({ user, params, body }) =>
    db.tx(async (tx) => {
      const [course] = await tx.query('SELECT slug FROM courses WHERE slug = $1', [params[0]])
      if (!course) throw missing()
      const problems = contentProblems('exam', body.content)
      if (problems.length) throw new Problem(400, 'content_wrong', { problems: problems.slice(0, 10) })
      const minutes = need.whole(body, 'minutes', 300)
      const percent = need.whole(body, 'passPercent', 100)
      if (!minutes || !percent) throw new Problem(400, 'field_missing', { field: minutes ? 'passPercent' : 'minutes' })
      await tx.query(
        `INSERT INTO exams (course_slug, content, minutes, pass_percent, live, updated_by) VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (course_slug) DO UPDATE SET content = excluded.content, minutes = excluded.minutes,
           pass_percent = excluded.pass_percent, live = excluded.live, updated_at = now(), updated_by = excluded.updated_by`,
        [course.slug, JSON.stringify(body.content), minutes, percent, body.live === true, user.id],
      )
      await audit(tx, user, 'exam_saved', course.slug, { live: body.live === true })
      return {}
    })

  const signedIn = ['student', 'instructor', 'staff', 'admin']
  const id = '([0-9a-f-]{36})'
  const slug = '([a-z0-9-]{1,80})'
  const routes = [
    ['GET', `/courses/${slug}/exam`, signedIn, show],
    ['POST', `/courses/${slug}/exam`, signedIn, start],
    ['POST', `/exam-attempts/${id}/answers`, signedIn, save],
    ['POST', `/exam-attempts/${id}/submit`, signedIn, submit],
    ['POST', `/manage/courses/${slug}/exam`, STAFF, saveExam],
  ]
  return { routes, closeLate }
}
