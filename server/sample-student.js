import { hashPassword, newToken } from './passwords.js'

/** Not an address that anyone can have. */
export const SAMPLE_STUDENT = 'sample.student@miristudy.invalid'

// The three courses this student has; the other samples can be bought. Lessons finished, where the next one stopped, wrong answers in the quiz
// and in each attempt at the test, and what the student wrote and was told.
const STUDIED = {
  'sample-first-korean': {
    finished: 2, stoppedAt: 4, wrong: 1, tests: [2, 0], note: '저는 학생입니다. = ကျွန်တော် / ကျွန်မက ကျောင်းသားပါ။',
    question: '저는 အစား 나는 လို့ ပြောလို့ရလားရှင့်။',
    answer: 'သူငယ်ချင်းတွေနဲ့ ပြောရင် 나는 လို့ ပြောလို့ရပါတယ်။ 입니다 နဲ့ ယဉ်ယဉ်ကျေးကျေး ပြောတဲ့အခါမှာတော့ 저는 ကို သုံးပါ။',
  },
  'sample-ielts-grammar': {
    finished: 1, stoppedAt: 5, wrong: 0, tests: [], note: 'since 2018 → have / has + past participle',
    question: 'just နဲ့ already ပါရင် present perfect ကိုပဲ သုံးရမလားရှင့်။',
  },
  'sample-ged-maths': { finished: 0, stoppedAt: 3, wrong: null, tests: [], note: '' },
}
/** The right answers, with the first `wrong` of them changed. */
const answersWith = (wrong, questions) => questions.map(({ answer }, at) => (at < wrong ? (answer + 1) % 4 : answer))

/**
 * An invented student who has three sample courses, to look at the dashboard with something in it.
 * Only for a developer's computer: the server offers this while payments are 'test'.
 * Nobody knows the password. Returns the account's id.
 */
export async function makeSampleStudent(tx) {
  const [{ id }] = await tx.query(
    `INSERT INTO users (email, display_name, role, password_hash) VALUES ($1, 'Kyle', 'student', $2)
     ON CONFLICT (email) DO UPDATE SET active = true RETURNING id`,
    [SAMPLE_STUDENT, await hashPassword(newToken())],
  )
  const courses = await tx.query(
    `SELECT c.slug, c.days, coalesce(c.price_mmk, 0) AS price FROM courses c JOIN teachers t ON t.id = c.teacher_id
     WHERE t.sample AND c.slug = ANY($2) AND NOT EXISTS (SELECT 1 FROM enrollments e WHERE e.course_slug = c.slug AND e.user_id = $1) ORDER BY t.position`,
    [id, Object.keys(STUDIED)],
  )
  const paidWith = ['kbzpay', 'visa', 'mpu']
  for (const [index, { slug, days, price }] of courses.entries()) {
    const { finished, stoppedAt, wrong, tests, note, question, answer } = STUDIED[slug]
    const ago = `now() - make_interval(days => ${index * 9 + 2})`
    await tx.query(
      `INSERT INTO purchases (user_id, course_slug, amount_mmk, days, method, paid_with, status, created_at, paid_at) VALUES ($1, $2, $3, $4, 'test', $5, 'paid', ${ago}, ${ago})`,
      [id, slug, price, days, paidWith[index % 3]],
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
      const answers = answersWith(wrong, quiz.content.questions)
      await tx.query(
        `INSERT INTO quiz_attempts (user_id, lesson_id, material_id, answers, score, total, created_at) VALUES ($1, $2, $3, $4, $5, $6, now() - make_interval(hours => $7::int))`,
        [id, lessons[0].id, quiz.id, JSON.stringify(answers), answers.length - wrong, answers.length, 3 + index * 20],
      )
    }
    for (const [at, missed] of tests.entries()) {
      const [{ content, pass_percent }] = await tx.query('SELECT content, pass_percent FROM exams WHERE course_slug = $1', [slug])
      const answers = answersWith(missed, content.questions)
      const day = `now() - make_interval(hours => ${(tests.length - at) * 20})`
      await tx.query(
        `INSERT INTO exam_attempts (user_id, course_slug, content, pass_percent, answers, started_at, ends_at, finished_at, score, total)
         VALUES ($1, $2, $3, $4, $5, ${day}, ${day} + interval '10 minutes', ${day} + interval '6 minutes', $6, $7)`,
        [id, slug, JSON.stringify(content), pass_percent, JSON.stringify(answers), answers.length - missed, answers.length],
      )
    }
    if (question) {
      const [asked] = await tx.query(
        `INSERT INTO questions (lesson_id, user_id, body, created_at, seen_at) VALUES ($1, $2, $3, now() - interval '30 hours', now() - interval '30 hours') RETURNING id`,
        [lessons[0].id, id, question],
      )
      if (answer) {
        await tx.query(
          `INSERT INTO answers (question_id, teacher_id, body, created_at) SELECT $1, teacher_id, $2, now() - interval '4 hours' FROM courses WHERE slug = $3`,
          [asked.id, answer, slug],
        )
      }
    }
  }
  return id
}
