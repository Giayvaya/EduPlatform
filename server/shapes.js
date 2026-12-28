import { LANGS } from './workflow.js'

/** The shapes that the pages expect. Nothing here needs a database or Node, so src/lib/demo.js uses them too. */

/** One text in up to three languages. Empty ones are left out, so the site falls back to English. */
export function words(row, field) {
  const [my, en, ko] = LANGS.map((lang) => row[`${field}_${lang}`])
  return { en: en || my || ko || '', ...(my && { my }), ...(ko && { ko }) }
}

export const lessonWords = (row) => words({ title_my: row.title_my, title_en: row.title, title_ko: row.title_ko }, 'title')

/** From this age nobody has to ask a parent or guardian. */
export const ADULT = 18

/** Full years since a date like "2008-04-30". Null when there is no such day. */
export function ageOf(birth, today = new Date()) {
  const born = typeof birth === 'string' && /^\d{4}-\d\d-\d\d$/.test(birth) ? new Date(`${birth}T00:00:00Z`) : null
  if (!born || Number.isNaN(born.getTime()) || born.toISOString().slice(0, 10) !== birth) return null
  return today.getUTCFullYear() - born.getUTCFullYear() - (today.toISOString().slice(5, 10) < birth.slice(5) ? 1 : 0)
}

/** The lesson to go on with: the one left half-way, or the first that is not done. Null when all are done. */
export function nextLesson(lessons) {
  const left = lessons.filter((lesson) => lesson.ready && !lesson.done)
  const started = left.filter((lesson) => lesson.seconds > 0).sort((a, b) => b.updated_at - a.updated_at)
  return started[0] ?? left[0] ?? null
}

const passed = ({ score, total, pass_percent }) => score * 100 >= pass_percent * total
/** The result of one attempt at a test. */
export const shown = (row) => row && { score: row.score, total: row.total, passed: passed(row), at: row.finished_at }

/** The first and the best of the finished attempts, oldest first. The first one was taken without knowing the answers. */
export function results(attempts) {
  const best = attempts.reduce((top, row) => (!top || row.score / row.total > top.score / top.total ? row : top), null)
  return { count: attempts.length, first: shown(attempts[0]) ?? null, best: shown(best) }
}
