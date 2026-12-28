import { HAS_COURSE, HAS_VIDEO, ON_SALE, OPEN_MATERIAL } from './catalogue.js'
import { need } from './http.js'
import { Problem } from './problem.js'
import { lessonWords, nextLesson, results, words } from './shapes.js'
import { STAFF } from './workflow.js'

/** The choices on the payment page. */
const PAID_WITH = ['visa', 'mastercard', 'mpu', 'kbzpay']
const signedIn = ['student', 'instructor', 'staff', 'admin']

/**
 * Buying, watching, notes and the student's own page.
 * `payments` is 'off', or 'test' on a developer's computer, where no money moves.
 */
export function createLearning({ db, audit, openLesson, closeLate, payments = 'off' }) {
  // --------------------------------------------------------------- buying

  /**
   * The payment is confirmed, so the course opens in the same moment.
   * Safe to call twice for one purchase: a payment service may repeat its message.
   */
  async function settle(tx, purchaseId) {
    const [bought] = await tx.query(
      `UPDATE purchases SET status = 'paid', paid_at = now() WHERE id = $1 AND status = 'pending' RETURNING *`,
      [purchaseId],
    )
    if (!bought) return
    await tx.query(
      `INSERT INTO enrollments (user_id, course_slug, ends_at) VALUES ($1, $2, now() + make_interval(days => $3::int))
       ON CONFLICT (user_id, course_slug) DO UPDATE SET
         starts_at = CASE WHEN enrollments.ends_at <= now() THEN now() ELSE enrollments.starts_at END,
         ends_at = greatest(enrollments.ends_at, now()) + make_interval(days => $3::int)`,
      [bought.user_id, bought.course_slug, bought.days],
    )
    await audit(tx, { id: bought.user_id }, 'course_bought', bought.id, { course: bought.course_slug })
  }

  const buy = ({ user, params, body }) =>
    db.tx(async (tx) => {
      if (payments === 'off') throw new Problem(409, 'payment_closed')
      const paidWith = body?.method === undefined ? null : need.oneOf(body, 'method', PAID_WITH)
      // One purchase at a time, so pressing the button twice buys once.
      await tx.query('SELECT 1 FROM users WHERE id = $1 FOR UPDATE', [user.id])
      const [course] = await tx.query(
        `SELECT c.slug, c.price_mmk, c.days, ${HAS_COURSE('c.slug', '$2')} AS owned
         FROM courses c JOIN teachers t ON t.id = c.teacher_id WHERE c.slug = $1 AND ${ON_SALE}`,
        [params[0], user.id],
      )
      if (!course) throw new Problem(404, 'not_found')
      if (course.owned) throw new Problem(409, 'already_yours')
      const [purchase] = await tx.query(
        `INSERT INTO purchases (user_id, course_slug, amount_mmk, days, method, paid_with) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
        // A course may have no price yet. That is only possible in a test payment.
        [user.id, course.slug, course.price_mmk ?? 0, course.days, payments, paidWith],
      )
      await settle(tx, purchase.id)
      return { id: purchase.id }
    })

  const purchases = async () => ({
    purchases: await db.query(
      `SELECT p.id, p.course_slug, p.amount_mmk, p.days, p.method, p.paid_with, p.status, p.created_at, u.display_name AS name, u.email,
              c.title_my, c.title_en, c.title_ko
       FROM purchases p JOIN users u ON u.id = p.user_id JOIN courses c ON c.slug = p.course_slug
       ORDER BY p.created_at DESC LIMIT 500`,
    ),
  })

  // ------------------------------------------------------- the own page

  async function learn({ user }) {
    await closeLate(db, user.id)
    const [courses, lessons, bought, notes, quizzes, exams, attempts, questions] = await Promise.all([
      db.query(
        `SELECT c.slug, c.exam, c.title_my, c.title_en, c.title_ko, e.ends_at, (e.ends_at IS NULL OR e.ends_at > now()) AS active,
                coalesce(${ON_SALE}, false) AS on_sale, t.name_my, t.name_en, t.name_ko,
                EXISTS (SELECT 1 FROM course_books b WHERE b.course_slug = c.slug) AS book
         FROM enrollments e JOIN courses c ON c.slug = e.course_slug LEFT JOIN teachers t ON t.id = c.teacher_id
         WHERE e.user_id = $1 ORDER BY active DESC, e.starts_at DESC, c.slug`,
        [user.id],
      ),
      db.query(
        `SELECT l.id, l.course_slug, l.title, l.title_my, l.title_ko, l.minutes, ${HAS_VIDEO} AS ready,
                coalesce(p.done, false) AS done, coalesce(p.seconds, 0) AS seconds, p.updated_at,
                ARRAY(SELECT m.kind FROM (
                  SELECT DISTINCT ON (m.kind) m.kind::text, m.pdf_file_id FROM materials m
                  WHERE m.submission_id = l.submission_id AND ${OPEN_MATERIAL} ORDER BY m.kind, m.version DESC
                ) m WHERE m.kind = 'quiz' OR m.pdf_file_id IS NOT NULL) AS materials
         FROM enrollments e JOIN lessons l ON l.course_slug = e.course_slug AND l.live
         LEFT JOIN lesson_progress p ON p.lesson_id = l.id AND p.user_id = e.user_id
         WHERE e.user_id = $1 ORDER BY l.position, l.published_at, l.id`,
        [user.id],
      ),
      db.query(
        `SELECT p.id, p.amount_mmk, p.days, p.method, p.paid_with, p.status, p.created_at, c.slug, c.title_my, c.title_en, c.title_ko
         FROM purchases p JOIN courses c ON c.slug = p.course_slug WHERE p.user_id = $1 ORDER BY p.created_at DESC LIMIT 100`,
        [user.id],
      ),
      db.query(
        `SELECT n.lesson_id, n.body, n.updated_at FROM lesson_notes n JOIN lessons l ON l.id = n.lesson_id AND l.live
         JOIN enrollments e ON e.course_slug = l.course_slug AND e.user_id = n.user_id
         WHERE n.user_id = $1 AND n.body <> '' ORDER BY n.updated_at DESC`,
        [user.id],
      ),
      // The best result of each lesson, as on the lesson page.
      db.query(
        `SELECT DISTINCT ON (q.lesson_id) q.lesson_id, q.score, q.total, max(q.created_at) OVER (PARTITION BY q.lesson_id) AS at
         FROM quiz_attempts q WHERE q.user_id = $1 ORDER BY q.lesson_id, q.score::real / q.total DESC`,
        [user.id],
      ),
      db.query(
        `SELECT x.course_slug, x.minutes, jsonb_array_length(x.content->'questions') AS questions
         FROM exams x JOIN enrollments e ON e.course_slug = x.course_slug AND e.user_id = $1 WHERE x.live`,
        [user.id],
      ),
      db.query(
        `SELECT course_slug, score, total, pass_percent, finished_at FROM exam_attempts WHERE user_id = $1 ORDER BY started_at`,
        [user.id],
      ),
      db.query(
        `SELECT q.id, q.lesson_id, q.body, q.created_at, count(a.id)::int AS answers, coalesce(bool_or(a.created_at > q.seen_at), false) AS fresh
         FROM questions q LEFT JOIN answers a ON a.question_id = q.id AND NOT a.hidden
         WHERE q.user_id = $1 AND NOT q.hidden GROUP BY q.id ORDER BY fresh DESC, q.created_at DESC LIMIT 100`,
        [user.id],
      ),
    ])
    const list = courses.map((course) => {
      const own = lessons.filter((lesson) => lesson.course_slug === course.slug)
      const next = course.active ? nextLesson(own) : null
      return {
        slug: course.slug,
        exam: course.exam,
        title: words(course, 'title'),
        teacher: words(course, 'name'),
        active: course.active,
        onSale: course.on_sale,
        endsAt: course.ends_at,
        book: course.book && course.active,
        list: own.map((lesson) => ({
          id: lesson.id,
          title: lessonWords(lesson),
          minutes: lesson.minutes,
          done: lesson.done,
          ready: lesson.ready,
          open: course.active && lesson.ready,
          quiz: lesson.materials.includes('quiz'),
          pdfs: lesson.materials.filter((kind) => kind !== 'quiz'),
        })),
        lessons: own.length,
        done: own.filter((lesson) => lesson.done).length,
        watchedAt: own.reduce((last, lesson) => (lesson.updated_at > last ? lesson.updated_at : last), 0) || null,
        next: next && { id: next.id, title: lessonWords(next), minutes: next.minutes, seconds: next.seconds },
      }
    })
    // What the lists below say about a lesson. Notes and results of an ended course stay readable.
    const place = (id) => {
      const lesson = lessons.find((item) => item.id === id)
      const course = lesson && list.find((item) => item.slug === lesson.course_slug)
      return course && { id, slug: course.slug, title: lessonWords(lesson), open: course.active && lesson.ready }
    }
    const known = (rows, more) => rows.map((row) => ({ ...place(row.lesson_id), ...more(row) })).filter((row) => row.id)
    return {
      courses: list,
      notes: known(notes, ({ body, updated_at }) => ({ text: body, at: updated_at })),
      quizzes: known(quizzes, ({ score, total, at }) => ({ score, total, at })).sort((a, b) => b.at - a.at),
      // A course has one test. The first score counts most, because the answers are shown afterwards.
      tests: list.flatMap((course) => {
        const exam = exams.find((row) => row.course_slug === course.slug)
        const own = attempts.filter((row) => row.course_slug === course.slug)
        if (!exam && own.length === 0) return []
        return {
          slug: course.slug,
          title: course.title,
          open: course.active && Boolean(exam),
          started: own.some((row) => !row.finished_at),
          questions: exam?.questions ?? own[0].total,
          minutes: exam?.minutes ?? null,
          ...results(own.filter((row) => row.finished_at)),
        }
      }),
      questions: questions
        .map((row) => ({ lesson: place(row.lesson_id), id: row.id, text: row.body, at: row.created_at, answers: row.answers, fresh: row.fresh }))
        .filter((row) => row.lesson)
        // Reading the answer is what clears the mark, so an answer that cannot be opened is never marked as new.
        .map((row) => ({ ...row, fresh: row.fresh && row.lesson.open })),
      purchases: bought.map(({ id, slug, amount_mmk, days, method, paid_with, status, created_at, ...row }) => ({
        id, slug, days, method, paidWith: paid_with, status, title: words(row, 'title'), amount: amount_mmk, at: created_at,
      })),
    }
  }

  // ------------------------------------------------------------- watching

  /**
   * This device may play, and the student's other devices stop at their next report.
   * The newest one wins, so nobody is locked out by a device they left behind.
   */
  async function play({ user, params, session }) {
    await openLesson(user, params[0])
    await db.query(
      'UPDATE sessions SET playing_at = CASE WHEN token_hash = $2 THEN now() END WHERE user_id = $1',
      [user.id, session],
    )
    return {}
  }

  async function saveProgress({ user, params, body, session }) {
    const lesson = await openLesson(user, params[0])
    const seconds = Number.isFinite(body.seconds) ? Math.min(Math.max(Math.round(body.seconds), 0), 86400) : null
    const done = typeof body.done === 'boolean' ? body.done : null
    if (body.playing === true && user.role === 'student' && !lesson.is_free) {
      const [mine] = await db.query(
        'UPDATE sessions SET playing_at = now() WHERE token_hash = $1 AND playing_at IS NOT NULL RETURNING 1 AS ok',
        [session],
      )
      // Nothing is saved, or the device left behind would move the place of the new one.
      if (!mine) throw new Problem(409, 'playing_elsewhere')
    }
    const [saved] = await db.query(
      `INSERT INTO lesson_progress (user_id, lesson_id, seconds, done) VALUES ($1, $2, coalesce($3::int, 0), coalesce($4::boolean, false))
       ON CONFLICT (user_id, lesson_id) DO UPDATE SET seconds = coalesce($3::int, lesson_progress.seconds),
         done = coalesce($4::boolean, lesson_progress.done), updated_at = now()
       RETURNING seconds, done`,
      [user.id, lesson.id, seconds, done],
    )
    return saved
  }

  async function saveNote({ user, params, body }) {
    const lesson = await openLesson(user, params[0])
    const text = need.text(body, 'text', 10000, { optional: true })
    await db.query(
      `INSERT INTO lesson_notes (user_id, lesson_id, body) VALUES ($1, $2, $3)
       ON CONFLICT (user_id, lesson_id) DO UPDATE SET body = excluded.body, updated_at = now()`,
      [user.id, lesson.id, text],
    )
    return {}
  }

  /** What the classroom shows around one lesson. The caller has checked that it may be opened. */
  async function around(user, lesson) {
    const [lessons, [mine], [course]] = await Promise.all([
      db.query(
        `SELECT l.id, l.title, l.title_my, l.title_ko, l.minutes, l.is_free, ${HAS_VIDEO} AS ready, coalesce(p.done, false) AS done
         FROM lessons l LEFT JOIN lesson_progress p ON p.lesson_id = l.id AND p.user_id = $2
         WHERE l.course_slug = $1 AND l.live ORDER BY l.position, l.published_at, l.id`,
        [lesson.course_slug, user?.id ?? null],
      ),
      db.query(
        `SELECT u.email, p.seconds, p.done, n.body AS note FROM users u
         LEFT JOIN lesson_progress p ON p.user_id = u.id AND p.lesson_id = $2
         LEFT JOIN lesson_notes n ON n.user_id = u.id AND n.lesson_id = $2 WHERE u.id = $1`,
        [user?.id ?? null, lesson.id],
      ),
      db.query(
        `SELECT EXISTS (SELECT 1 FROM course_books WHERE course_slug = $1) AS book, EXISTS (SELECT 1 FROM exams WHERE course_slug = $1 AND live) AS exam`,
        [lesson.course_slug],
      ),
    ])
    const all = lesson.enrolled || STAFF.includes(user?.role)
    return {
      lessons: lessons.map((row) => ({
        id: row.id,
        title: lessonWords(row),
        minutes: row.minutes,
        free: row.is_free,
        done: row.done,
        ready: row.ready,
        open: row.ready && (all || row.is_free),
      })),
      progress: mine ? { seconds: mine.seconds ?? 0, done: mine.done ?? false } : null,
      note: mine?.note ?? '',
      // Only for people who have the course: its questions, textbook and test.
      member: all,
      book: all && course.book,
      exam: all && course.exam,
      // Moves over the picture, so a copy shows who made it. Free lessons are for everyone.
      mark: user?.role === 'student' && !lesson.is_free ? mine.email : null,
    }
  }

  const id = '([0-9a-f-]{36})'
  const routes = [
    ['POST', '/courses/([a-z0-9-]{1,80})/buy', ['student'], buy],
    ['GET', '/purchases', STAFF, purchases],
    ['GET', '/learn', signedIn, learn],
    ['POST', `/lessons/${id}/play`, signedIn, play],
    ['POST', `/lessons/${id}/progress`, signedIn, saveProgress],
    ['POST', `/lessons/${id}/note`, signedIn, saveNote],
  ]
  return { routes, around }
}
