import { forStudent } from '../../server/content.js'
import { ABOUT, COURSE_DAYS, SAMPLES, STAGES, TEST_RULES } from '../../server/sample-courses.js'
import { SAMPLE_EXAMS, SAMPLE_MATERIALS } from '../../server/sample-materials.js'
import { codeDigits, normaliseEmail, normalisePhone, passwordProblem, registrationProblem } from '../../server/rules.js'
import { nextLesson, results, shown } from '../../server/shapes.js'
import { PAYMENT_METHODS } from './payment.js'
import { load, save } from './storage.js'

/*
 * Answers in place of the server while the site has no database, so that buying and studying can be tried.
 * It has the sample courses and one example student. Everything stays in this browser, and no money moves.
 * The answers have the shape of the server's own (tests/demo.test.js compares them).
 */

const KEY = 'miristudy-demo'
const DAY = 86400000
const LATE = 15000 // A test closes this long after its end, as on the server.
const USER = { id: 'demo', name: 'Kyle', role: 'student' }
const PROFILE = { email: 'kyle@example.com', name: USER.name, phone: '', birthDate: '2004-03-15' }
// No letter is sent, so the page shows the code.
const CODE = '123456'
// `profile`: what was typed in the registration form. Never the password.
const NOBODY = { user: false, waiting: null, profile: PROFILE, courses: {}, purchases: [], progress: {}, notes: {}, quizzes: {}, exams: [], questions: [] }

// Kept here too, because private browsing can block the storage.
let memory = NOBODY
const read = () => ({ ...NOBODY, ...(load(KEY) ?? memory) })
function write(state) {
  memory = state
  save(KEY, state)
}

const fail = (code, more) => {
  throw Object.assign(new Error(code), { code, ...more })
}
const now = () => new Date().toISOString()
const words = ([my, en, ko]) => ({ en, my, ko })

const teacherOf = ({ slug, exam, name, headline }) => ({ slug, exam, name: words(name), headline: words(headline), sample: true, photo: null })
const COURSES = SAMPLES.flatMap((teacher) =>
  teacher.courses.map((course) => ({
    ...course,
    exam: course.exam ?? teacher.exam,
    teacher,
    lessons: course.lessons.map((lesson, at) => ({ ...lesson, id: `${course.slug}-${at + 1}`, title: words(lesson.title), free: at === 0, slug: course.slug })),
  })),
)
const LESSONS = COURSES.flatMap((course) => course.lessons)

const findCourse = (slug) => COURSES.find((course) => course.slug === slug) ?? fail('not_found')
const owns = (state, slug) => state.user && Date.parse(state.courses[slug]?.endsAt) > Date.now()
/** In the server's order. */
const KINDS = ['handout', 'workbook', 'quiz', 'summary']

const quizOf = (lesson) => (lesson.free ? SAMPLE_MATERIALS[lesson.slug].quiz : null)
/** The lesson with what the student did in it. */
const studied = (state, lesson) => {
  const { seconds = 0, done = false, at = null } = state.progress[lesson.id] ?? {}
  return { ...lesson, ready: true, seconds, done, updated_at: at && Date.parse(at) }
}
const best = (attempts = []) => attempts.reduce((top, row) => (!top || row.score > top.score ? row : top), null)

const courseCard = (course) => ({
  slug: course.slug,
  exam: course.exam,
  level: course.level,
  title: words(course.title),
  intro: words(course.intro),
  stage: words(STAGES[course.stage].name),
  stageId: `stage-${course.stage}`,
  teacher: { slug: course.teacher.slug, name: words(course.teacher.name) },
  lessons: course.lessons.length,
  days: COURSE_DAYS,
  price: course.price,
  sample: true,
  taster: course.lessons[0].id,
})

function openLesson(state, id) {
  const lesson = LESSONS.find((item) => item.id === id) ?? fail('not_found')
  if (!lesson.free && !owns(state, lesson.slug)) fail('course_needed', { course: lesson.slug })
  return lesson
}
const ownCourse = (state, slug) => {
  const course = findCourse(slug)
  if (!owns(state, slug)) fail('course_needed', { course: slug })
  return course
}
const text = (body) => String(body.text ?? '').trim() || fail('field_missing', { field: 'text' })

// ------------------------------------------------------------- visitors

const catalogue = () => ({ teachers: SAMPLES.map(teacherOf), courses: COURSES.map(courseCard) })

function teacherPage(_state, slug) {
  const teacher = SAMPLES.find((item) => item.slug === slug) ?? fail('not_found')
  const own = COURSES.filter((course) => course.teacher === teacher)
  const [{ id, title, video }] = own[0].lessons
  return {
    teacher: { ...teacherOf(teacher), about: words(ABOUT) },
    stages: STAGES.map((stage, at) => ({ id: `stage-${at}`, name: words(stage.name), note: words(stage.note) })),
    courses: own.map(courseCard),
    taster: { id, title, video_embed: null, sample_video: video, has_file: false },
    hidden: false,
  }
}

function coursePage(state, slug) {
  const course = findCourse(slug)
  const owned = Boolean(owns(state, slug))
  const lessons = course.lessons.map((lesson) => studied(state, lesson))
  return {
    course: { ...courseCard(course), audience: words(course.audience), goals: words(course.goals), lang: 'my' },
    teacher: teacherOf(course.teacher),
    stages: STAGES.map((stage, at) => ({ id: `stage-${at}`, name: words(stage.name) })),
    lessons: lessons.map(({ id, title, minutes, free, done }) => ({ id, title, minutes, page: null, free, ready: true, open: free || owned, done })),
    book: false,
    exam: { questions: SAMPLE_EXAMS[slug].questions.length, minutes: TEST_RULES.minutes, open: owned },
    owned,
    ended: Boolean(state.courses[slug]) && !owned,
    endsAt: state.courses[slug]?.endsAt ?? null,
    next: owned ? (nextLesson(lessons)?.id ?? null) : null,
    hidden: false,
  }
}

function lessonPage(state, id) {
  const lesson = openLesson(state, id)
  const course = findCourse(lesson.slug)
  const owned = Boolean(owns(state, course.slug))
  const { seconds, done } = studied(state, lesson)
  const [title_my, title_en, title_ko] = course.title
  const top = best(state.quizzes[id])
  return {
    lesson: {
      id,
      title: lesson.title.en,
      course_slug: course.slug,
      title_my: lesson.title.my,
      title_ko: lesson.title.ko,
      course: { title_my, title_en, title_ko },
      video_embed: null,
      sample_video: lesson.video,
      has_file: false,
      is_free: lesson.free,
      owned,
    },
    lessons: course.lessons.map((item) => ({
      id: item.id, title: item.title, minutes: item.minutes, free: item.free, done: studied(state, item).done, ready: true, open: item.free || owned,
    })),
    progress: state.user ? { seconds, done } : null,
    note: state.notes[id]?.text ?? '',
    member: owned,
    book: false,
    exam: owned,
    mark: state.user && !lesson.free ? state.profile.email : null,
    materials: lesson.free ? KINDS.map((kind) => ({ kind, lang: 'my', content: forStudent(kind, SAMPLE_MATERIALS[course.slug][kind]), pdf: false })) : [],
    best: top && { score: top.score, total: top.total },
  }
}

function answerQuiz(state, id, { answers }) {
  const { questions } = quizOf(openLesson(state, id)) ?? fail('not_found')
  if (!Array.isArray(answers) || answers.length !== questions.length || !answers.every((item) => [0, 1, 2, 3].includes(item))) fail('answer_all')
  const score = questions.filter((question, at) => question.answer === answers[at]).length
  const total = questions.length
  if (state.user) write({ ...state, quizzes: { ...state.quizzes, [id]: [...(state.quizzes[id] ?? []), { score, total, at: now() }] } })
  return { score, total, results: questions.map(({ answer, explanation }) => ({ answer, explanation })) }
}

// -------------------------------------------------------------- student

function buy(state, slug, { method }) {
  const course = findCourse(slug)
  if (!PAYMENT_METHODS.some((item) => item.id === method)) fail('field_missing', { field: 'method' })
  if (owns(state, slug)) fail('already_yours')
  const id = `demo-${state.purchases.length + 1}`
  const purchase = { id, slug, days: COURSE_DAYS, method: 'test', paidWith: method, status: 'paid', title: words(course.title), amount: course.price, at: now() }
  const period = { startsAt: purchase.at, endsAt: new Date(Date.now() + COURSE_DAYS * DAY).toISOString() }
  write({ ...state, purchases: [purchase, ...state.purchases], courses: { ...state.courses, [slug]: period } })
  return { id }
}

function saveProgress(state, id, { seconds, done }) {
  openLesson(state, id)
  const old = state.progress[id] ?? { seconds: 0, done: false }
  const saved = { seconds: Number.isFinite(seconds) ? Math.max(Math.round(seconds), 0) : old.seconds, done: typeof done === 'boolean' ? done : old.done }
  write({ ...state, progress: { ...state.progress, [id]: { ...saved, at: now() } } })
  return saved
}

function saveNote(state, id, body) {
  openLesson(state, id)
  write({ ...state, notes: { ...state.notes, [id]: { text: String(body.text ?? '').trim(), at: now() } } })
  return {}
}

const place = (state, id) => {
  const lesson = LESSONS.find((item) => item.id === id)
  return { id, slug: lesson.slug, title: lesson.title, open: Boolean(owns(state, lesson.slug)) }
}
const newest = (a, b) => b.at.localeCompare(a.at)

function learn(before) {
  const state = closeLate(before)
  const mine = COURSES.filter((course) => state.courses[course.slug]).sort((a, b) => state.courses[b.slug].startsAt.localeCompare(state.courses[a.slug].startsAt))
  const courses = mine.map((course) => {
    const active = Boolean(owns(state, course.slug))
    const lessons = course.lessons.map((lesson) => studied(state, lesson))
    const next = active ? nextLesson(lessons) : null
    const last = Math.max(...lessons.map((lesson) => lesson.updated_at ?? 0))
    return {
      slug: course.slug,
      exam: course.exam,
      title: words(course.title),
      teacher: words(course.teacher.name),
      active,
      onSale: true,
      endsAt: state.courses[course.slug].endsAt,
      book: false,
      list: lessons.map((lesson) => ({
        id: lesson.id, title: lesson.title, minutes: lesson.minutes, done: lesson.done, ready: true, open: active, quiz: Boolean(quizOf(lesson)), pdfs: [],
      })),
      lessons: lessons.length,
      done: lessons.filter((lesson) => lesson.done).length,
      watchedAt: last ? new Date(last).toISOString() : null,
      next: next && { id: next.id, title: next.title, minutes: next.minutes, seconds: next.seconds },
    }
  })
  // What was done in a free lesson shows once its course is bought.
  const known = (rows) => Object.entries(rows).filter(([id]) => state.courses[LESSONS.find((lesson) => lesson.id === id)?.slug])
  return {
    courses,
    notes: known(state.notes).filter(([, note]) => note.text).map(([id, note]) => ({ ...place(state, id), ...note })).sort(newest),
    quizzes: known(state.quizzes).map(([id, rows]) => ({ ...place(state, id), ...best(rows), at: rows.at(-1).at })).sort(newest),
    tests: courses.map(({ slug, title, active }) => {
      const own = state.exams.filter((row) => row.slug === slug)
      return {
        slug,
        title,
        open: active,
        started: own.some((row) => !row.finished_at),
        questions: SAMPLE_EXAMS[slug].questions.length,
        minutes: TEST_RULES.minutes,
        ...results(own.filter((row) => row.finished_at)),
      }
    }),
    questions: state.questions.map(({ id, lesson, text: body, at }) => ({ lesson: place(state, lesson), id, text: body, at, answers: 0, fresh: false })),
    purchases: state.purchases,
  }
}

// ------------------------------------------------------------- the test

const finish = (attempt, answers) => ({
  ...attempt,
  answers,
  score: SAMPLE_EXAMS[attempt.slug].questions.filter((question, at) => question.answer === answers[at]).length,
  finished_at: new Date(Math.min(Date.now(), Date.parse(attempt.ends_at))).toISOString(),
})
const isLate = (attempt) => !attempt.finished_at && Date.parse(attempt.ends_at) + LATE < Date.now()
const replace = (state, attempt) => ({ ...state, exams: state.exams.map((row) => (row.id === attempt.id ? attempt : row)) })

/** Marks the tests whose time ran out, with the answers that were saved until then. */
function closeLate(state) {
  if (!state.exams.some(isLate)) return state
  const next = { ...state, exams: state.exams.map((row) => (isLate(row) ? finish(row, row.answers) : row)) }
  write(next)
  return next
}

const running = (state, slug) => {
  const row = state.exams.find((item) => item.slug === slug && !item.finished_at)
  if (!row) return null
  const seconds = Math.max(0, Math.trunc((Date.parse(row.ends_at) - Date.now()) / 1000))
  return { id: row.id, seconds, answers: row.answers, questions: forStudent('exam', SAMPLE_EXAMS[slug]).questions }
}

function showExam(before, slug) {
  const course = ownCourse(before, slug)
  const state = closeLate(before)
  const { title, questions } = SAMPLE_EXAMS[slug]
  return {
    course: { slug, title: words(course.title), owned: true },
    exam: { title, questions: questions.length, ...TEST_RULES },
    open: running(state, slug),
    results: results(state.exams.filter((row) => row.slug === slug && row.finished_at)),
  }
}

function startExam(before, slug) {
  ownCourse(before, slug)
  const state = closeLate(before)
  const open = running(state, slug)
  if (open) return open
  const total = SAMPLE_EXAMS[slug].questions.length
  const attempt = {
    id: `demo-${state.exams.length + 1}`, slug, total, pass_percent: TEST_RULES.passPercent, answers: Array(total).fill(null),
    ends_at: new Date(Date.now() + TEST_RULES.minutes * 60000).toISOString(), finished_at: null,
  }
  const next = { ...state, exams: [...state.exams, attempt] }
  write(next)
  return running(next, slug)
}

const ownAttempt = (state, id) => state.exams.find((row) => row.id === id) ?? fail('not_found')
function given(attempt, answers) {
  const right = Array.isArray(answers) && answers.length === attempt.total && answers.every((item) => item === null || [0, 1, 2, 3].includes(item))
  return right ? answers : fail('bad_request')
}

function saveAnswers(state, id, body) {
  const attempt = ownAttempt(state, id)
  const answers = given(attempt, body.answers)
  if (attempt.finished_at || isLate(attempt)) fail('exam_over')
  write(replace(state, { ...attempt, answers }))
  return {}
}

function submitExam(state, id, body) {
  let attempt = ownAttempt(state, id)
  if (!attempt.finished_at) {
    attempt = finish(attempt, isLate(attempt) ? attempt.answers : given(attempt, body.answers))
    write(replace(state, attempt))
  }
  return { ...shown(attempt), questions: SAMPLE_EXAMS[attempt.slug].questions.map((question, at) => ({ ...question, chosen: attempt.answers[at] })) }
}

// ------------------------------------------------------------ questions

// Nobody is there to answer, so these stay the student's own.
const question = (state) => ({ id, text: body, at }) => ({ id, name: state.profile.name, text: body, at, hidden: false, mine: true, answers: [] })

function lessonQuestions(state, id) {
  ownCourse(state, openLesson(state, id).slug)
  return { questions: state.questions.filter((row) => row.lesson === id).map(question(state)) }
}
function courseQuestions(state, slug) {
  ownCourse(state, slug)
  const rows = state.questions.map((row) => ({ row, lesson: place(state, row.lesson) })).filter(({ lesson }) => lesson.slug === slug)
  return { questions: rows.map(({ row, lesson }) => ({ ...question(state)(row), lesson: { id: lesson.id, title: lesson.title } })) }
}
function ask(state, lesson, body) {
  ownCourse(state, openLesson(state, lesson).slug)
  const at = now()
  const id = `demo-${Date.parse(at)}`
  write({ ...state, questions: [{ id, lesson, text: text(body), at }, ...state.questions] })
  return { id }
}
function rewrite(state, id, body) {
  const changed = text(body)
  write({ ...state, questions: state.questions.map((row) => (row.id === id ? { ...row, text: changed } : row)) })
  return {}
}
function removeQuestion(state, id) {
  write({ ...state, questions: state.questions.filter((row) => row.id !== id) })
  return {}
}

// --------------------------------------------------------------- routes

const userOf = ({ profile }) => ({ ...USER, name: profile.name })
const me = (state) => ({ user: state.user ? userOf(state) : null, may: { materials: false, answers: false }, recruiting: false, registering: false, mail: false, payments: 'test' })
/** One press makes the example student. Signing out forgets everything it did. */
function enter(state) {
  write({ ...state, user: true, profile: PROFILE })
  return { user: USER }
}

const asked = () => ({ id: 'demo', seconds: 60, minutes: 10, demo: CODE })
const checkCode = ({ code }) => codeDigits(code) === CODE || fail('code_wrong')

/** Registering can be tried to the end. It opens the same example student, under the name that was typed. */
function register(state, body) {
  const name = String(body.name ?? '').trim() || fail('field_missing', { field: 'name' })
  const problem = registrationProblem(body)
  if (problem) fail(problem)
  write({ ...state, waiting: { email: normaliseEmail(body.email), name, phone: normalisePhone(body.phone) ?? '', birthDate: body.birthDate } })
  return asked()
}
function confirm(state, body) {
  checkCode(body)
  const next = { ...NOBODY, user: true, profile: state.waiting ?? fail('code_expired') }
  write(next)
  return { user: userOf(next) }
}
const forgot = (_state, { email }) => (normaliseEmail(email) ? asked() : fail('email_wrong'))
function reset(state, body) {
  const problem = passwordProblem(String(body.password ?? ''), '')
  if (problem) fail(problem)
  checkCode(body)
  write({ ...state, user: true })
  return { user: userOf(state) }
}
function saveAccount(state, { name, phone }) {
  if (!String(name ?? '').trim()) fail('field_missing', { field: 'name' })
  if (String(phone ?? '').trim() && !normalisePhone(phone)) fail('phone_wrong')
  write({ ...state, profile: { ...state.profile, name: name.trim(), phone: normalisePhone(phone) ?? '' } })
  return {}
}
function leave() {
  write(NOBODY)
  save('miristudy-guide-hidden', null) // The next one sees the guide again (src/account/FirstSteps.jsx).
  return {}
}

const visitor = true
const ROUTES = [
  ['GET', '/me', me, visitor],
  ['POST', '/sample-student', enter, visitor],
  ['POST', '/login', () => fail('trial_only'), visitor],
  ['POST', '/register', register, visitor],
  ['POST', '/register/confirm', confirm, visitor],
  ['POST', '/codes/resend', asked, visitor],
  ['POST', '/password/forgot', forgot, visitor],
  ['POST', '/password/reset', reset, visitor],
  ['GET', '/account', (state) => state.profile],
  ['POST', '/account', saveAccount],
  ['POST', '/logout', leave, visitor],
  ['GET', '/catalogue', catalogue, visitor],
  ['GET', '/teachers/([^/]+)', teacherPage, visitor],
  ['GET', '/courses/([^/]+)', coursePage, visitor],
  ['GET', '/lessons/([^/]+)', lessonPage, visitor],
  ['POST', '/lessons/([^/]+)/quiz', answerQuiz, visitor],
  ['POST', '/courses/([^/]+)/buy', buy],
  ['GET', '/learn', learn],
  ['POST', '/lessons/([^/]+)/play', () => ({})],
  ['POST', '/lessons/([^/]+)/progress', saveProgress],
  ['POST', '/lessons/([^/]+)/note', saveNote],
  ['GET', '/courses/([^/]+)/exam', showExam],
  ['POST', '/courses/([^/]+)/exam', startExam],
  ['POST', '/exam-attempts/([^/]+)/answers', saveAnswers],
  ['POST', '/exam-attempts/([^/]+)/submit', submitExam],
  ['GET', '/lessons/([^/]+)/questions', lessonQuestions],
  ['POST', '/lessons/([^/]+)/questions', ask],
  ['GET', '/courses/([^/]+)/questions', courseQuestions],
  ['POST', '/questions/([^/]+)', rewrite],
  ['POST', '/questions/([^/]+)/remove', removeQuestion],
].map(([method, path, run, open]) => ({ method, pattern: new RegExp(`^${path}$`), run, open }))

/** Answers one request as the server would. Everything that needs a real account stays closed. */
export async function answer(url, body) {
  const method = body === undefined ? 'GET' : 'POST'
  const route = ROUTES.find((item) => item.method === method && item.pattern.test(url)) ?? fail('not_open')
  const state = read()
  if (!route.open && !state.user) fail('login_needed')
  const [, id] = route.pattern.exec(url)
  return structuredClone(route.run(state, ...(id === undefined ? [] : [id]), body))
}
