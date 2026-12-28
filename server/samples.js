/**
 * Puts the invented teachers and courses of sample-courses.js into the database, to look at the site before real ones exist.
 * The site marks them as samples.
 *
 *   npm run samples -- add
 *   npm run samples -- remove
 *
 * Stop the local server first: the local database allows one program at a time.
 */
import process from 'node:process'
import { pathToFileURL } from 'node:url'
import { makeBook } from './books.js'
import { openConfiguredDatabase, openConfiguredStorage } from './config.js'
import { printPdf } from './pdf.js'
import { Problem } from './problem.js'
import { ABOUT, COURSE_DAYS, SAMPLES, STAGES, TEST_RULES } from './sample-courses.js'
import { SAMPLE_EXAMS, SAMPLE_MATERIALS } from './sample-materials.js'
import { SAMPLE_STUDENT } from './sample-student.js'

const three = (field, [my, en, ko]) => ({ [`${field}_my`]: my, [`${field}_en`]: en, [`${field}_ko`]: ko })

async function insert(tx, table, values) {
  const names = Object.keys(values)
  const [row] = await tx.query(
    `INSERT INTO ${table} (${names.join(', ')}) VALUES (${names.map((_, i) => `$${i + 1}`).join(', ')}) RETURNING *`,
    Object.values(values),
  )
  return row
}

export async function removeSamples(db) {
  return db.tx(async (tx) => {
    const mine = 'SELECT slug FROM courses WHERE teacher_id IN (SELECT id FROM teachers WHERE sample)'
    await tx.query('DELETE FROM users WHERE phone = $1', [SAMPLE_STUDENT])
    await tx.query(`DELETE FROM lessons WHERE course_slug IN (${mine})`)
    await tx.query(`DELETE FROM enrollments WHERE course_slug IN (${mine})`)
    await tx.query(`DELETE FROM purchases WHERE method = 'test' AND course_slug IN (${mine})`)
    // Only what this file made: no uploaded file.
    await tx.query(
      `DELETE FROM submissions s WHERE s.course_slug IN (${mine})
         AND NOT EXISTS (SELECT 1 FROM files f WHERE f.submission_id = s.id)`,
    )
    await tx.query(`UPDATE invites SET course_slug = NULL WHERE course_slug IN (${mine})`)
    // Stops here, and undoes everything above, if someone made a real lesson in a sample course or really paid for one.
    await tx.query('DELETE FROM courses WHERE teacher_id IN (SELECT id FROM teachers WHERE sample)')
    return (await tx.query('DELETE FROM teachers WHERE sample RETURNING id')).length
  })
}

export async function addSamples(db) {
  await removeSamples(db)
  return db.tx(async (tx) => {
    for (const [index, { slug, exam, name, headline, courses }] of SAMPLES.entries()) {
      const teacher = await insert(tx, 'teachers', {
        slug, exam, ...three('name', name), ...three('headline', headline), ...three('about', ABOUT), sample: true, live: true, position: index + 1,
      })
      const stages = []
      for (const [at, stage] of STAGES.entries()) {
        stages.push(await insert(tx, 'stages', { teacher_id: teacher.id, ...three('name', stage.name), ...three('note', stage.note), position: at + 1 }))
      }
      for (const course of courses) {
        await insert(tx, 'courses', {
          slug: course.slug, exam: course.exam ?? exam, teacher_id: teacher.id, stage_id: stages[course.stage].id, level: course.level, price_mmk: course.price, days: COURSE_DAYS, live: true,
          ...three('title', course.title), ...three('intro', course.intro), ...three('audience', course.audience), ...three('goals', course.goals),
        })
        await insert(tx, 'exams', { course_slug: course.slug, content: JSON.stringify(SAMPLE_EXAMS[course.slug]), minutes: TEST_RULES.minutes, pass_percent: TEST_RULES.passPercent, live: true })
        const work = await insert(tx, 'submissions', {
          course_slug: course.slug, title: course.lessons[0].title[1], transcript: '', rights_confirmed: true, status: 'published',
        })
        for (const [kind, content] of Object.entries(SAMPLE_MATERIALS[course.slug])) {
          await insert(tx, 'materials', {
            submission_id: work.id, kind, version: 1, lang: 'my', status: 'approved', source: 'staff', content: JSON.stringify(content), reviewed_at: new Date(),
          })
        }
        for (const [at, { title: [my, en, ko], minutes, video }] of course.lessons.entries()) {
          await insert(tx, 'lessons', {
            course_slug: course.slug, title: en, title_my: my, title_ko: ko, minutes,
            position: at + 1, is_free: at === 0, sample_video: video, submission_id: at === 0 ? work.id : null,
          })
        }
      }
    }
    return SAMPLES.length
  })
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const run = { add: addSamples, remove: removeSamples }[process.argv[2]]
  if (!run) {
    console.error('Usage: npm run samples -- add | remove')
    process.exit(1)
  }
  const db = await openConfiguredDatabase()
  const storage = openConfiguredStorage()
  const slugs = SAMPLES.flatMap(({ courses }) => courses.map((course) => course.slug))
  try {
    const old = await db.query('SELECT file_id FROM course_books WHERE course_slug = ANY($1)', [slugs])
    console.log(`${await run(db)} sample teachers: ${process.argv[2]} done`)
    for (const { file_id } of old) await storage.remove('materials', file_id)
    if (run === addSamples) {
      for (const slug of slugs) await makeBook({ db, storage, printPdf }, slug)
      console.log(`${slugs.length} textbooks are printed.`)
    }
  } catch (error) {
    // The samples themselves are there. Staff can make the books later, on a computer with Chrome.
    if (!(error instanceof Problem)) throw error
    console.error(`The textbooks could not be printed: ${error.code}`)
  } finally {
    await db.close()
  }
}
