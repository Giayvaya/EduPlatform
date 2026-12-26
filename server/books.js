import { Readable } from 'node:stream'
import { HAS_BOOK_PARTS, HAS_COURSE, ON_SALE, words } from './catalogue.js'
import { sendFile } from './http.js'
import { chapterPages, courseHtml } from './pdf.js'
import { Problem } from './problem.js'
import { STAFF, isStaff } from './workflow.js'

const missing = () => new Problem(404, 'not_found')
const AREA = 'materials'
/** What each printed collection holds from one lesson, in this order. */
const PARTS = { book: ['handout', 'workbook'], summary: ['summary'], quiz: ['quiz'] }
const inOne = (row, field, lang) => words(row, field)[lang] ?? words(row, field).en

/** The approved materials of the lessons on the site, one chapter for each lesson that has some. */
async function chaptersOf(db, course, kinds) {
  const rows = await db.query(
    `SELECT DISTINCT ON (l.position, l.published_at, l.id, m.kind) l.id, l.title AS title_en, l.title_my, l.title_ko, m.id AS material, m.kind, m.lang, m.content
     FROM lessons l JOIN materials m ON m.submission_id = l.submission_id AND m.status = 'approved' AND m.kind = ANY($2)
     WHERE l.course_slug = $1 AND l.live ORDER BY l.position, l.published_at, l.id, m.kind, m.version DESC`,
    [course.slug, kinds],
  )
  return [...new Set(rows.map((row) => row.id))].map((id) => {
    const own = rows.filter((row) => row.id === id)
    return {
      id,
      title: inOne(own[0], 'title', course.lang),
      parts: kinds.flatMap((kind) => own.find((row) => row.kind === kind) ?? []),
    }
  })
}

async function findCourse(db, slug) {
  const [course] = await db.query('SELECT slug, lang, title_my, title_en, title_ko FROM courses WHERE slug = $1', [slug])
  if (!course) throw missing()
  return { ...course, name: inOne(course, 'title', course.lang) }
}

/** Everything that decides what is in the book, as one text. A new version of a material has a new id. */
const contentsOf = (course, chapters) =>
  JSON.stringify([course.lang, course.name, chapters.map(({ id, title, parts }) => [id, title, parts.map((part) => part.material)])])

/** Prints the students' textbook and stores it. The lessons learn the page on which they begin. */
export async function makeBook({ db, storage, printPdf }, slug, user = null, record = async () => {}) {
  const course = await findCourse(db, slug)
  const chapters = await chaptersOf(db, course, PARTS.book)
  if (chapters.length === 0) throw new Problem(409, 'book_empty')
  const html = (pages) => courseHtml({ kind: 'book', lang: course.lang, course: course.name, chapters, pages })
  // Printed twice: the page numbers for the contents list are known only after the first time.
  const pages = chapterPages(await printPdf(html()), chapters.length)
  const pdf = await printPdf(html(pages))
  const saved = await storage.save(AREA, Readable.from([pdf]), { types: ['application/pdf'], maxBytes: 100 * 1024 ** 2 })
  let old
  try {
    old = await db.tx(async (tx) => {
      const [before] = await tx.query('SELECT file_id FROM course_books WHERE course_slug = $1 FOR UPDATE', [slug])
      await tx.query(
        `INSERT INTO course_books (course_slug, file_id, bytes, made_by, contents) VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (course_slug) DO UPDATE SET file_id = excluded.file_id, bytes = excluded.bytes, made_at = now(),
           made_by = excluded.made_by, contents = excluded.contents`,
        [slug, saved.id, saved.bytes, user?.id ?? null, contentsOf(course, chapters)],
      )
      await tx.query('UPDATE lessons SET book_page = NULL WHERE course_slug = $1', [slug])
      for (const [i, { id }] of chapters.entries()) await tx.query('UPDATE lessons SET book_page = $2 WHERE id = $1', [id, pages[i]])
      await record(tx, course)
      return before?.file_id
    })
  } catch (error) {
    await storage.remove(AREA, saved.id).catch((problem) => console.error('Could not remove a file:', problem))
    throw error
  }
  if (old) await storage.remove(AREA, old).catch((problem) => console.error('Could not remove a file:', problem))
}

/** The textbook for students, and the printed materials for teachers. */
export function createBooks({ db, storage, printPdf, audit }) {
  async function studentBook({ user, params, req, res }) {
    const [book] = await db.query(
      `SELECT b.file_id AS id, b.bytes, c.title_my, c.title_en, c.title_ko, c.lang, ${HAS_COURSE('c.slug', '$2')} AS owned
       FROM courses c JOIN course_books b ON b.course_slug = c.slug WHERE c.slug = $1`,
      [params[0], user.id],
    )
    if (!book) throw missing()
    if (!book.owned && !isStaff(user)) throw new Problem(403, 'course_needed', { course: params[0] })
    const file = { area: AREA, id: book.id, bytes: book.bytes, mime: 'application/pdf', original_name: `${inOne(book, 'title', book.lang)}.pdf` }
    sendFile(req, res, { file, storage, download: true })
  }

  async function bookAgain({ user, params }) {
    await makeBook({ db, storage, printPdf }, params[0], user, (tx, course) => audit(tx, user, 'book_made', course.slug))
    return {}
  }

  /** The test and the textbook of one course, for staff. `old`: the book is no longer what would be printed now. */
  async function courseStudy({ params }) {
    const course = await findCourse(db, params[0])
    const [chapters, [exam], [book]] = await Promise.all([
      chaptersOf(db, course, PARTS.book),
      db.query('SELECT content, minutes, pass_percent, live FROM exams WHERE course_slug = $1', [course.slug]),
      db.query('SELECT made_at, bytes, contents FROM course_books WHERE course_slug = $1', [course.slug]),
    ])
    return {
      exam: exam ? { content: exam.content, minutes: exam.minutes, passPercent: exam.pass_percent, live: exam.live } : null,
      book: book ? { madeAt: book.made_at, bytes: Number(book.bytes), old: book.contents !== contentsOf(course, chapters) } : null,
      canMakeBook: chapters.length > 0,
    }
  }

  // ------------------------------------------------------------ teachers

  /** Staff switch this on for one account. It is read again for every request, so switching it off works at once. */
  const mayOpen = (user) => {
    if (!isStaff(user) && !user.materials) throw new Problem(403, 'not_allowed')
  }

  async function library({ user }) {
    mayOpen(user)
    const rows = await db.query(
      `SELECT c.slug, c.exam, c.title_my, c.title_en, c.title_ko, t.name_my, t.name_en, t.name_ko, ${HAS_BOOK_PARTS} AS book,
              EXISTS (SELECT 1 FROM lessons l JOIN materials m ON m.submission_id = l.submission_id WHERE l.course_slug = c.slug AND l.live AND m.status = 'approved' AND m.kind = 'summary') AS summary,
              EXISTS (SELECT 1 FROM lessons l JOIN materials m ON m.submission_id = l.submission_id WHERE l.course_slug = c.slug AND l.live AND m.status = 'approved' AND m.kind = 'quiz') AS quiz,
              EXISTS (SELECT 1 FROM exams x WHERE x.course_slug = c.slug AND x.live) AS test
       FROM courses c JOIN teachers t ON t.id = c.teacher_id WHERE ${ON_SALE} ORDER BY t.position, t.created_at, c.position, c.slug`,
    )
    return {
      courses: rows.map((row) => ({
        slug: row.slug,
        exam: row.exam,
        title: words(row, 'title'),
        teacher: words(row, 'name'),
        kinds: [row.book && 'book', row.summary && 'summary', row.quiz && 'quiz', row.test && 'exam'].filter(Boolean),
      })),
    }
  }

  /** Made for this person at this moment, with their name at the bottom of every page. */
  async function print({ user, params, req, res }) {
    mayOpen(user)
    const [slug, kind] = params
    const [open] = await db.query(`SELECT 1 FROM courses c JOIN teachers t ON t.id = c.teacher_id WHERE c.slug = $1 AND ${ON_SALE}`, [slug])
    if (!open) throw missing()
    const course = await findCourse(db, slug)
    const chapters = kind === 'exam' ? await examOf(slug, course.lang) : await chaptersOf(db, course, PARTS[kind])
    if (chapters.length === 0) throw missing()
    const pdf = await printPdf(courseHtml({ kind, lang: course.lang, course: course.name, chapters }), {
      // The date in Myanmar, written as 2026-12-31.
      note: `${user.name} · ${new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Yangon' })}`,
    })
    await audit(db, user, 'material_opened', slug, { kind })
    res.writeHead(200, {
      'Content-Type': 'application/pdf',
      'Content-Length': pdf.length,
      'Cache-Control': 'private, no-store',
      'Content-Disposition': 'inline',
    })
    res.end(req.method === 'HEAD' ? undefined : pdf)
  }

  async function examOf(slug, lang) {
    const [exam] = await db.query('SELECT content, minutes, pass_percent FROM exams WHERE course_slug = $1 AND live', [slug])
    return exam ? [{ title: exam.content.title, parts: [{ kind: 'exam', lang, content: { ...exam.content, minutes: exam.minutes, passPercent: exam.pass_percent } }] }] : []
  }

  const makers = ['instructor', ...STAFF]
  const slug = '([a-z0-9-]{1,80})'
  return [
    ['GET', `/courses/${slug}/book`, ['student', ...makers], studentBook],
    ['GET', `/manage/courses/${slug}/study`, STAFF, courseStudy],
    ['POST', `/manage/courses/${slug}/book`, STAFF, bookAgain],
    ['GET', '/library', makers, library],
    ['GET', `/library/${slug}/(book|summary|quiz|exam)`, makers, print],
  ]
}
