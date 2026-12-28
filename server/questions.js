import { HAS_COURSE, ON_SALE } from './catalogue.js'
import { need } from './http.js'
import { Problem } from './problem.js'
import { lessonWords, words } from './shapes.js'
import { STAFF, isStaff } from './workflow.js'

const missing = () => new Problem(404, 'not_found')
const MAX_TEXT = 2000

/** Questions about a lesson. The company answers, and a teacher only where staff have allowed it. */
export function createQuestions({ db, audit, openLesson }) {
  /** Adds the answers to these questions. Hidden ones are for staff only. */
  async function withAnswers(rows, user) {
    const answers = await db.query(
      `SELECT a.id, a.question_id, a.body, a.hidden, a.created_at, t.name_my, t.name_en, t.name_ko
       FROM answers a LEFT JOIN teachers t ON t.id = a.teacher_id
       WHERE a.question_id = ANY($1) AND ($2 OR NOT a.hidden) ORDER BY a.created_at`,
      [rows.map((row) => row.id), isStaff(user)],
    )
    return rows.map((row) => ({
      id: row.id,
      // A name, never an email address or a phone number.
      name: row.name,
      text: row.body,
      at: row.created_at,
      hidden: row.hidden,
      mine: row.user_id === user.id,
      answers: answers
        .filter((answer) => answer.question_id === row.id)
        .map((answer) => ({ id: answer.id, name: answer.name_en ? words(answer, 'name') : null, text: answer.body, at: answer.created_at, hidden: answer.hidden })),
    }))
  }

  /** The lesson, for people who have its course. A free lesson alone is not enough. */
  async function askable(user, id) {
    const lesson = await openLesson(user, id)
    if (!lesson.enrolled && !isStaff(user)) throw new Problem(403, 'course_needed', { course: lesson.course_slug })
    return lesson
  }

  async function ofLesson({ user, params }) {
    const lesson = await askable(user, params[0])
    const rows = await db.query(
      `SELECT q.*, u.display_name AS name FROM questions q JOIN users u ON u.id = q.user_id
       WHERE q.lesson_id = $1 AND (NOT q.hidden OR q.user_id = $2 OR $3) ORDER BY q.user_id = $2 DESC, q.created_at DESC LIMIT 100`,
      [lesson.id, user.id, isStaff(user)],
    )
    await db.query('UPDATE questions SET seen_at = now() WHERE lesson_id = $1 AND user_id = $2', [lesson.id, user.id])
    return { questions: await withAnswers(rows, user) }
  }

  /** Every question of a course in one list, with the lesson it is about. The student's own come first. */
  async function ofCourse({ user, params }) {
    const [course] = await db.query(
      `SELECT ${HAS_COURSE('c.slug', '$2')} AS owned, ${ON_SALE} AS on_sale FROM courses c LEFT JOIN teachers t ON t.id = c.teacher_id WHERE c.slug = $1`,
      [params[0], user.id],
    )
    if (!course) throw missing()
    if (!course.owned && !isStaff(user)) throw course.on_sale ? new Problem(403, 'course_needed', { course: params[0] }) : missing()
    const rows = await db.query(
      `SELECT q.*, u.display_name AS name, l.title, l.title_my, l.title_ko
       FROM questions q JOIN users u ON u.id = q.user_id JOIN lessons l ON l.id = q.lesson_id
       WHERE l.course_slug = $1 AND l.live AND (NOT q.hidden OR q.user_id = $2 OR $3)
       ORDER BY q.user_id = $2 DESC, q.created_at DESC LIMIT 200`,
      [params[0], user.id, isStaff(user)],
    )
    await db.query('UPDATE questions SET seen_at = now() WHERE user_id = $1 AND id = ANY($2)', [user.id, rows.map((row) => row.id)])
    const list = await withAnswers(rows, user)
    return { questions: list.map((item, i) => ({ ...item, lesson: { id: rows[i].lesson_id, title: lessonWords(rows[i]) } })) }
  }

  async function ask({ user, params, body }) {
    const lesson = await askable(user, params[0])
    const text = need.text(body, 'text', MAX_TEXT)
    const [row] = await db.query('INSERT INTO questions (lesson_id, user_id, body) VALUES ($1, $2, $3) RETURNING id', [lesson.id, user.id, text])
    return row
  }

  /** The student's own question, while nobody has answered it. */
  const UNANSWERED = 'id = $1 AND user_id = $2 AND NOT EXISTS (SELECT 1 FROM answers a WHERE a.question_id = questions.id)'

  /** Waits for an answer that is being written at this moment, so that it is never lost or left under another question. */
  const change = (sql, ...values) =>
    db.tx(async (tx) => {
      await tx.query('SELECT 1 FROM questions WHERE id = $1 FOR UPDATE', [values[0]])
      const [changed] = await tx.query(`${sql} WHERE ${UNANSWERED} RETURNING id`, values)
      if (!changed) throw new Problem(409, 'question_answered')
      return {}
    })

  const rewrite = async ({ user, params, body }) => change('UPDATE questions SET body = $3', params[0], user.id, need.text(body, 'text', MAX_TEXT))
  const remove = ({ user, params }) => change('DELETE FROM questions', params[0], user.id)

  /** The questions this person may answer: all for staff, the own courses for a teacher with the permission. */
  const DONE = '(q.hidden OR EXISTS (SELECT 1 FROM answers a WHERE a.question_id = q.id AND NOT a.hidden))'
  const ANSWERABLE = `($1::boolean OR (t.user_id = $2 AND t.can_answer))`

  async function waiting({ user }) {
    const rows = await db.query(
      `SELECT q.*, u.display_name AS name, l.title, l.title_my, l.title_ko, c.title_my AS course_my, c.title_en AS course_en, c.title_ko AS course_ko,
              ${DONE} AS done
       FROM questions q JOIN users u ON u.id = q.user_id JOIN lessons l ON l.id = q.lesson_id
       JOIN courses c ON c.slug = l.course_slug LEFT JOIN teachers t ON t.id = c.teacher_id
       WHERE ${ANSWERABLE} AND ($1 OR NOT q.hidden)
       -- The student who has waited longest comes first. Below them, the newest finished ones.
       ORDER BY done, CASE WHEN ${DONE} THEN NULL ELSE q.created_at END, q.created_at DESC LIMIT 200`,
      [isStaff(user), user.id],
    )
    const list = await withAnswers(rows, user)
    return {
      questions: list.map((item, i) => ({
        ...item,
        waiting: !rows[i].done,
        lesson: { id: rows[i].lesson_id, title: lessonWords(rows[i]) },
        course: words(rows[i], 'course'),
      })),
    }
  }

  const answer = ({ user, params, body }) =>
    db.tx(async (tx) => {
      const [question] = await tx.query(
        `SELECT q.id, t.id AS teacher_id FROM questions q JOIN lessons l ON l.id = q.lesson_id JOIN courses c ON c.slug = l.course_slug
         LEFT JOIN teachers t ON t.id = c.teacher_id WHERE q.id = $3 AND ${ANSWERABLE} AND ($1 OR NOT q.hidden) FOR UPDATE OF q`,
        [isStaff(user), user.id, params[0]],
      )
      if (!question) throw missing()
      const [row] = await tx.query('INSERT INTO answers (question_id, user_id, teacher_id, body) VALUES ($1, $2, $3, $4) RETURNING id', [
        question.id, user.id, isStaff(user) ? null : question.teacher_id, need.text(body, 'text', MAX_TEXT),
      ])
      await audit(tx, user, 'question_answered', question.id)
      return row
    })

  /** `table` comes from the routes below, never from a request. */
  const hide = (table, action) => ({ user, params, body }) =>
    db.tx(async (tx) => {
      const hidden = body.hidden === true
      const [row] = await tx.query(`UPDATE ${table} SET hidden = $2 WHERE id = $1 RETURNING id`, [params[0], hidden])
      if (!row) throw missing()
      await audit(tx, user, `${action}_${hidden ? 'hidden' : 'shown'}`, row.id)
      return {}
    })

  const signedIn = ['student', 'instructor', 'staff', 'admin']
  const id = '([0-9a-f-]{36})'
  return [
    ['GET', `/lessons/${id}/questions`, signedIn, ofLesson],
    ['GET', '/courses/([a-z0-9-]{1,80})/questions', signedIn, ofCourse],
    ['POST', `/lessons/${id}/questions`, signedIn, ask],
    ['GET', '/questions', ['instructor', ...STAFF], waiting],
    ['POST', `/questions/${id}`, signedIn, rewrite],
    ['POST', `/questions/${id}/remove`, signedIn, remove],
    ['POST', `/questions/${id}/answer`, ['instructor', ...STAFF], answer],
    ['POST', `/questions/${id}/hide`, STAFF, hide('questions', 'question')],
    ['POST', `/answers/${id}/hide`, STAFF, hide('answers', 'answer')],
  ]
}
