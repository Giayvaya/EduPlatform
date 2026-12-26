import { hashPassword, newToken } from './passwords.js'

/** Not a number that anyone can have. */
export const SAMPLE_STUDENT = '+95000000001'

// One entry for each sample course: lessons finished, where the next one stopped, and what the student wrote.
const STUDIED = {
  'sample-first-korean': { finished: 2, stoppedAt: 4, wrong: 1, note: '저는 학생입니다. = ကျွန်တော် / ကျွန်မက ကျောင်းသားပါ။' },
  'sample-ielts-grammar': { finished: 1, stoppedAt: 5, wrong: 0, note: 'since 2018 → have / has + past participle' },
  'sample-ged-maths': { finished: 0, stoppedAt: 3, wrong: null, note: '' },
}

/**
 * An invented student who has every sample course, to look at the dashboard with something in it.
 * Only for a developer's computer: the server offers this while payments are 'test'.
 * Nobody knows the password. Returns the account's id.
 */
export async function makeSampleStudent(tx) {
  const [{ id }] = await tx.query(
    `INSERT INTO users (phone, display_name, role, password_hash) VALUES ($1, 'Kyle', 'student', $2)
     ON CONFLICT (phone) DO UPDATE SET active = true RETURNING id`,
    [SAMPLE_STUDENT, await hashPassword(newToken())],
  )
  const courses = await tx.query(
    `SELECT c.slug, c.days, coalesce(c.price_mmk, 0) AS price FROM courses c JOIN teachers t ON t.id = c.teacher_id
     WHERE t.sample AND NOT EXISTS (SELECT 1 FROM enrollments e WHERE e.course_slug = c.slug AND e.user_id = $1) ORDER BY t.position`,
    [id],
  )
  for (const [index, { slug, days, price }] of courses.entries()) {
    const { finished, stoppedAt, wrong, note } = STUDIED[slug] ?? { finished: 0, stoppedAt: 0, wrong: null, note: '' }
    const ago = `now() - make_interval(days => ${index * 9 + 2})`
    await tx.query(
      `INSERT INTO purchases (user_id, course_slug, amount_mmk, days, method, status, created_at, paid_at) VALUES ($1, $2, $3, $4, 'test', 'paid', ${ago}, ${ago})`,
      [id, slug, price, days],
    )
    await tx.query(
      `INSERT INTO enrollments (user_id, course_slug, starts_at, ends_at) VALUES ($1, $2, ${ago}, ${ago} + make_interval(days => $3::int))`,
      [id, slug, days],
    )
    const lessons = await tx.query('SELECT id, submission_id FROM lessons WHERE course_slug = $1 AND live ORDER BY position', [slug])
    for (const [at, lesson] of lessons.slice(0, finished + 1).entries()) {
      await tx.query(
        `INSERT INTO lesson_progress (user_id, lesson_id, seconds, done, updated_at)
         VALUES ($1, $2, $3, $4, now() - make_interval(hours => $5::int))`,
        [id, lesson.id, at < finished ? 0 : stoppedAt, at < finished, 2 + index * 20 + (finished - at) * 6],
      )
    }
    if (note) await tx.query('INSERT INTO lesson_notes (user_id, lesson_id, body) VALUES ($1, $2, $3)', [id, lessons[0].id, note])
    const [quiz] = wrong === null ? [] : await tx.query(
      `SELECT id, content FROM materials WHERE submission_id = $1 AND kind = 'quiz' AND status = 'approved' ORDER BY version DESC LIMIT 1`,
      [lessons[0].submission_id],
    )
    if (quiz) {
      const right = quiz.content.questions.map((question) => question.answer)
      const answers = right.map((answer, at) => (at < wrong ? (answer + 1) % 4 : answer))
      await tx.query(
        `INSERT INTO quiz_attempts (user_id, lesson_id, material_id, answers, score, total, created_at) VALUES ($1, $2, $3, $4, $5, $6, now() - make_interval(hours => $7::int))`,
        [id, lessons[0].id, quiz.id, JSON.stringify(answers), right.length - wrong, right.length, 3 + index * 20],
      )
    }
  }
  return id
}
