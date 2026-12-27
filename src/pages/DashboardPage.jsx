import { useEffect, useState } from 'react'
import CourseCards from '../components/dashboard/CourseCards'
import CourseRoom, { RoomLessons, RoomPanel, RoomRow } from '../components/dashboard/CourseRoom'
import DashboardFrame from '../components/dashboard/DashboardFrame'
import QuestionBoard from '../components/dashboard/QuestionBoard'
import { BookOpenIcon, QuizIcon, ReceiptIcon } from '../components/dashboard/DashboardIcons'
import { InfoIcon } from '../components/Icons'
import { categoryOf } from '../data/catalogue'
import { clearLessonNotes, getClassroomCourseById, getFlatLessons, loadLessonNotes } from '../data/classroomData'
import { findCourse } from '../data/courses'
import {
  DASHBOARD_STORAGE_KEYS,
  DEMO_QUESTIONS,
  DEMO_STUDENT,
  DEMO_STUDY_NOTES,
  ENROLLED_COURSES,
  UPCOMING_SCHEDULE,
  WEEKLY_GOAL_HOURS,
  WEEKLY_STUDY_HOURS,
} from '../data/dashboardData'
import { DEMO_QUIZZES, INITIAL_DEMO_ATTEMPTS, clearQuizDrafts, loadQuizAttempts, saveQuizAttempts } from '../data/quizzesData'
import { L, fill, useLang } from '../lib/lang'
import { useSession } from '../lib/account'
import { clearDemoPurchases, formatMmk, loadSuccessfulPurchases } from '../lib/payment'
import { useRoute } from '../lib/route'

const TEXT = {
  demo: L('နမူနာ ဒက်ရှ်ဘုတ် -', 'Demo dashboard:', '예시 대시보드:'),
  notice: L(
    'အောက်က တိုးတက်မှု၊ လေ့လာချိန်နဲ့ အစီအစဉ်တွေက နမူနာတွေပါ။ အမှတ်အသားတွေကို ဒီဘရောက်ဇာမှာပဲ သိမ်းပါတယ်။',
    'the progress, study time and tasks below are sample data. Your marks are saved only in this browser.',
    '아래 진도, 공부 시간, 할 일은 예시입니다. 표시한 내용은 이 브라우저에만 저장됩니다.',
  ),
  student: L(
    'သင်တန်း ၃ ခု လေ့လာနေတဲ့ နမူနာကျောင်းသားရဲ့ ဒက်ရှ်ဘုတ်ကို ကြည့်ရန်',
    'See the dashboard of a sample student with 3 courses',
    '강좌 3개를 수강 중인 예시 학생의 대시보드 보기',
  ),
  due: L('ဒီအပတ် လုပ်ရန်', 'Due this week', '이번 주 할 일'),
  time: L('လေ့လာချိန် (နာရီ)', 'Study time (hours)', '공부 시간 (시간)'),
  goal: L('ပန်းတိုင် {goal} နာရီ၊ လေ့လာပြီး {hours} နာရီ', '{hours} of {goal} goal hours', '목표 {goal}시간 중 {hours}시간'),
  notes: L('လေ့လာမှု မှတ်စုများ', 'Study notes', '공부 노트'),
  reset: L('နမူနာကို မူလအတိုင်း ပြန်ထားရန်', 'Reset demo data', '예시 데이터 초기화'),
  resetBody: L(
    'သင်ခန်းစာ၊ အစီအစဉ်၊ ဉာဏ်စမ်းမှတ်တမ်း၊ မှတ်စုနဲ့ မေးခွန်းတွေကို မူလနမူနာအတိုင်း ပြန်ထားပါမယ်။ ကိုယ်တိုင်ရေးထားတာတွေနဲ့ စမ်းသပ်ဝယ်ထားတဲ့ သင်တန်းတွေ ပျက်သွားပါမယ်။',
    'This puts lessons, tasks, quiz history, notes and questions back to the sample data. What you wrote yourself and your demo purchases are deleted.',
    '강의, 할 일, 퀴즈 기록, 노트, 질문을 처음 예시로 되돌립니다. 직접 쓴 내용과 예시로 구매한 강좌는 지워집니다.',
  ),
  resetButton: L('ပြန်ထားရန်', 'Reset', '초기화'),
  wasReset: L(
    'သင်ခန်းစာ၊ အစီအစဉ်၊ ဉာဏ်စမ်းမှတ်တမ်း၊ မှတ်စုနဲ့ မေးခွန်းတွေကို မူလအတိုင်း ပြန်ထားပြီးပါပြီ။',
    'Lessons, tasks, quiz history, notes and questions are back to the sample data.',
    '강의, 할 일, 퀴즈 기록, 노트, 질문을 처음 예시로 되돌렸습니다.',
  ),
  last: L('နောက်ဆုံး ကြည့်ခဲ့တာ - {day}', 'Last opened: {day}', '최근 학습: {day}'),
  bought: L('{day} မှာ စမ်းဝယ်ထားတာ', 'Demo purchase: {day}', '예시 구매: {day}'),
  history: L('ဝယ်ယူမှု မှတ်တမ်း', 'Purchase history', '결제 내역'),
  noHistory: L('စမ်းဝယ်ထားတဲ့ သင်တန်း မရှိသေးပါဘူး။', 'You have not made a demo purchase yet.', '아직 예시로 구매한 강좌가 없습니다.'),
  plans: L('စီစဉ်ထားတဲ့ သင်တန်းတွေ ကြည့်ရန်', 'See the planned courses', '개설 예정 강좌 보기'),
  receipt: L('ပြေစာ', 'Receipt', '영수증'),
  noQuizzes: L('ဒီသင်တန်းအတွက် ဉာဏ်စမ်း မရှိသေးပါဘူး။', 'There are no quizzes for this course yet.', '이 강좌에는 아직 퀴즈가 없습니다.'),
  sample: L('နမူနာဆရာ - {name}', 'Sample teacher: {name}', '예시 선생님: {name}'),
  minutes: L('{count} မိနစ်', '{count} min', '{count}분'),
  quizzes: L('ဉာဏ်စမ်းနဲ့ စာမေးပွဲ', 'Quizzes and tests', '퀴즈와 시험'),
  questions: L('မေးခွန်း {count} ခု', '{count} questions', '문제 {count}개'),
  best: L('အကောင်းဆုံး {score}%', 'Best {score}%', '최고 {score}%'),
  untaken: L('မဖြေရသေးပါ', 'Not taken yet', '아직 안 풂'),
  take: L('ဖြေရန်', 'Take', '풀기'),
  again: L('ကြည့်ရန်', 'View', '보기'),
  files: L('သင်ခန်းစာ ဖိုင်များ', 'Course materials', '강의 자료'),
  download: L('ဒေါင်းလုဒ်', 'Download', '내려받기'),
  askHint: L(
    'ဒါက နမူနာမို့ မေးခွန်းကို ဘယ်သူ့ဆီမှ မပို့ပါဘူး။ ဒီဘရောက်ဇာမှာပဲ သိမ်းထားပါတယ်။',
    'This is a demo, so your question is not sent to anyone. It is saved only in this browser.',
    '예시 화면이라 질문이 아무에게도 전송되지 않습니다. 이 브라우저에만 저장됩니다.',
  ),
  remove: L('ဖျက်ရန်', 'Delete', '지우기'),
  noNotes: L('ဒီသင်တန်းအတွက် မှတ်စု မရှိသေးပါဘူး။', 'There are no notes for this course yet.', '이 강좌에는 아직 노트가 없습니다.'),
}

const HEADINGS = {
  courses: {
    title: L('ကိုယ့်ဒက်ရှ်ဘုတ်', 'My Dashboard', '내 대시보드'),
    intro: L(
      'သင်တန်းတစ်ခုကို ရွေးပြီး သင်ခန်းစာ၊ ဉာဏ်စမ်း၊ မှတ်စုနဲ့ မေးခွန်းတွေကို ကြည့်ပါ။',
      'Choose a course to open its lessons, quizzes, notes and Q&A.',
      '강좌를 누르면 그 강좌의 강의, 퀴즈, 노트, Q&A가 열립니다.',
    ),
  },
  schedule: {
    title: L('အချိန်ဇယား', 'Schedule', '일정'),
    intro: L(
      'ဒီအပတ် အစီအစဉ်နဲ့ လေ့လာချိန်ကို ကြည့်ပါ။',
      'See this week’s tasks and study time.',
      '이번 주 할 일과 공부 시간을 확인하세요.',
    ),
  },
  purchases: {
    title: TEXT.history,
    intro: L(
      'စမ်းဝယ်ထားတဲ့ သင်တန်းတွေနဲ့ ပြေစာတွေကို ကြည့်ပါ။ တကယ့်ငွေ မပေးရပါဘူး။',
      'See your demo purchases and their receipts. No real money was charged.',
      '예시로 구매한 강좌와 영수증을 확인하세요. 실제로 결제된 돈은 없습니다.',
    ),
  },
  settings: {
    title: L('ဆက်တင်များ', 'Settings', '설정'),
    intro: L(
      'ဒီနမူနာ ဒက်ရှ်ဘုတ်ကို စီမံနိုင်ပါတယ်။ အကောင့်နဲ့ ချိတ်ဆက်မထားပါဘူး။',
      'Manage this demo dashboard. No account is connected.',
      '이 예시 대시보드를 관리합니다. 계정과 연결되어 있지 않습니다.',
    ),
  },
}

const defaultIds = (items) =>
  items.filter((item) => item.defaultCompleted).map((item) => item.id)
const NONE = []
// The classroom ends every course with a review lesson. It counts here too, so both places show the same progress.
const COURSES = ENROLLED_COURSES.map((course) => ({
  ...course,
  lessons: [...course.lessons, ...getFlatLessons(getClassroomCourseById(course.id)).slice(course.lessons.length)],
}))
/** A planned course bought with the demo payment, in the same form as the sample courses. */
const boughtCourse = ({ courseId, purchaseDate }) => {
  const plan = findCourse(courseId)
  return plan && { id: plan.slug, code: plan.code, title: plan.title, category: categoryOf(plan.exam), bought: purchaseDate, lessons: getFlatLessons(getClassroomCourseById(plan.slug)) }
}
const isQuestion = (item) => typeof item?.id === 'string' && typeof item.text === 'string' && !Number.isNaN(Date.parse(item.at))
const DEFAULT_LESSONS = defaultIds(ENROLLED_COURSES.flatMap((course) => course.lessons))
const DEFAULT_SESSIONS = defaultIds(UPCOMING_SCHEDULE)

const weekHours = WEEKLY_STUDY_HOURS.reduce((sum, item) => sum + item.hours, 0)
const longestDay = Math.max(...WEEKLY_STUDY_HOURS.map((item) => item.hours))

/** A list that stays in this browser. `isRight` leaves out damaged items. */
function useStoredList(storageKey, fallback, isRight = Boolean) {
  const [ids, setIds] = useState(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(storageKey))
      return Array.isArray(saved) ? saved.filter(isRight) : fallback
    } catch {
      return fallback
    }
  })

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(ids))
    } catch {
      // Private browsing can block storage. The marks then last one visit.
    }
  }, [storageKey, ids])
  return [ids, setIds]
}

/** A list of ids that stays in this browser. The classroom uses the same list of lessons. */
function useStoredIds(storageKey, fallback) {
  const [ids, setIds] = useStoredList(storageKey, fallback)
  const toggle = (id) =>
    setIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
  return [ids, toggle, () => setIds(fallback)]
}

/** The demo dashboard: #/dashboard has the courses, #/dashboard/course/<course>/<part> is inside one. */
export default function DashboardPage() {
  const { lang, t, n, date } = useLang()
  // The open part is in the address, so the back button and links work.
  const { id, rest } = useRoute()
  const { payments } = useSession()
  const [lessonIds, , resetLessons] = useStoredIds(DASHBOARD_STORAGE_KEYS.COMPLETED_LESSONS, DEFAULT_LESSONS)
  const [sessionIds, toggleSession, resetSessions] = useStoredIds(DASHBOARD_STORAGE_KEYS.COMPLETED_SESSIONS, DEFAULT_SESSIONS)
  const [asked, setAsked] = useStoredList(DASHBOARD_STORAGE_KEYS.QUESTIONS, NONE, isQuestion)
  const [purchases, setPurchases] = useState(loadSuccessfulPurchases)
  const [wasReset, setWasReset] = useState(false)
  const courses = [...COURSES, ...purchases.map(boughtCourse).filter(Boolean)]

  const reset = () => {
    resetLessons()
    resetSessions()
    saveQuizAttempts(INITIAL_DEMO_ATTEMPTS)
    clearQuizDrafts()
    clearLessonNotes()
    clearDemoPurchases()
    setPurchases(NONE)
    setAsked(NONE)
    setWasReset(true)
  }

  const notice = (
    <div className="dashboard__notice" role="note">
      <InfoIcon size={18} />
      <p>
        <strong>{t(TEXT.demo)}</strong> {t(TEXT.notice)}
      </p>
      {payments === 'test' && (
        <a className="dashboard__sample" href="#/sample-student">
          {t(TEXT.student)}
        </a>
      )}
    </div>
  )

  const open = id === 'course' && courses.find((course) => course.id === rest[0])
  if (open) return <DemoRoom course={open} part={rest[1]} lessonIds={lessonIds} notice={notice} asked={asked} setAsked={setAsked} />

  const tasksPanel = (
    <section className="dashboard__panel" aria-labelledby="tasks">
      <h2 id="tasks">{t(TEXT.due)}</h2>
      <ul>
        {UPCOMING_SCHEDULE.map((session) => (
          <li key={session.id}>
            <label className="dashboard__task">
              <input
                type="checkbox"
                checked={sessionIds.includes(session.id)}
                onChange={() => toggleSession(session.id)}
              />
              <span className="dashboard__task-text">
                <span className="dashboard__task-title">
                  {t(session.subject)}
                </span>
                <span className="dashboard__task-due">
                  {t(session.date)}, {n(session.time)}
                </span>
              </span>
            </label>
          </li>
        ))}
      </ul>
    </section>
  )

  const timePanel = (
    <section className="dashboard__panel" aria-labelledby="time">
      <h2 id="time">{t(TEXT.time)}</h2>
      <ul className="dashboard__chart">
        {WEEKLY_STUDY_HOURS.map((item) => (
          <li key={item.id} title={t(item.focus)}>
            <span className="dashboard__chart-value">
              {n(item.hours.toFixed(1))}
            </span>
            <span
              className="dashboard__chart-bar"
              style={{ height: `${(item.hours / longestDay) * 96}px` }}
            />
            <span className="dashboard__chart-day">{t(item.short)}</span>
          </li>
        ))}
      </ul>
      <div className="dashboard__bar" aria-hidden="true">
        <span style={{ width: `${Math.min(100, (weekHours / WEEKLY_GOAL_HOURS) * 100)}%` }} />
      </div>
      <p className="dashboard__goal">
        {fill(t(TEXT.goal), {
          hours: n(weekHours.toFixed(1)),
          goal: n(WEEKLY_GOAL_HOURS),
        })}
      </p>
    </section>
  )

  const settingsPanel = (
    <section className="dashboard__panel" aria-labelledby="reset">
      <h2 id="reset">{t(TEXT.reset)}</h2>
      <p>{t(TEXT.resetBody)}</p>
      <div className="dashboard__reset">
        <button type="button" className="btn btn-primary" onClick={reset}>
          {t(TEXT.resetButton)}
        </button>
        <p role="status">{wasReset && t(TEXT.wasReset)}</p>
      </div>
    </section>
  )

  const purchasesPanel = (
    <RoomPanel title={TEXT.history} empty={purchases.length === 0 && TEXT.noHistory} icon={ReceiptIcon} action={{ href: '#/plans', label: TEXT.plans }}>
      <ul>
        {purchases.map((row) => (
          <RoomRow
            key={row.transactionId}
            mark={<ReceiptIcon />}
            title={t(findCourse(row.courseId)?.title ?? row.courseName)}
            href={`#/checkout/receipt/${encodeURIComponent(row.transactionId)}`}
            facts={[date(row.purchaseDate), row.paymentMethodName]}
            state={formatMmk(row.demoPrice, lang)}
            action={t(TEXT.receipt)}
          />
        ))}
      </ul>
    </RoomPanel>
  )

  const cards = courses.map((course) => ({
    id: course.id,
    href: `#/dashboard/course/${course.id}`,
    category: course.category,
    title: course.title,
    facts: [course.code, course.bought ? fill(t(TEXT.bought), { day: date(course.bought) }) : fill(t(TEXT.last), { day: t(course.lastAccessed) })],
    next: course.lessons.find((lesson) => !lessonIds.includes(lesson.id))?.title,
    done: course.lessons.filter((lesson) => lessonIds.includes(lesson.id)).length,
    total: course.lessons.length,
  }))
  const views = {
    courses: <CourseCards courses={cards} />,
    schedule: (
      <div className="dashboard__side dashboard__side--two">
        {tasksPanel}
        {timePanel}
      </div>
    ),
    purchases: purchasesPanel,
    settings: settingsPanel,
  }
  const tab = Object.hasOwn(views, id ?? '') ? id : 'courses'
  return (
    <DashboardFrame title={t(HEADINGS[tab].title)} intro={t(HEADINGS[tab].intro)} notice={notice} sidebar={{ active: tab }}>
      {views[tab]}
    </DashboardFrame>
  )
}

const hoursAgo = (hours) => new Date(Date.now() - hours * 3600000).toISOString()
// Worked out once, so the times do not move while the page is open.
const SAMPLE_QUESTIONS = DEMO_QUESTIONS.map(({ name, asked, answered, answer, ...item }) => ({
  ...item,
  name: name ?? DEMO_STUDENT.firstName,
  mine: !name,
  at: hoursAgo(asked),
  answers: answer ? [{ id: `${item.id}-answer`, text: answer, at: hoursAgo(answered) }] : [],
}))

/** Inside one demo course. `asked` are the visitor's own questions, kept in this browser. */
function DemoRoom({ course, part, lessonIds, notice, asked, setAsked }) {
  const { t, n, date } = useLang()
  const [attempts] = useState(loadQuizAttempts)
  const [written] = useState(loadLessonNotes)
  const minutes = (count) => fill(t(TEXT.minutes), { count: n(count) })
  const lessons = course.lessons.map((lesson) => ({
    id: lesson.id,
    title: lesson.title,
    href: `#/classroom/${course.id}/${lesson.id}`,
    done: lessonIds.includes(lesson.id),
    facts: [minutes(lesson.minutes)],
  }))
  const next = lessons.find((lesson) => !lesson.done)
  const quizzes = DEMO_QUIZZES.filter((quiz) => quiz.courseId === course.id)
  const own = asked.map((item) => ({ ...item, name: DEMO_STUDENT.firstName, mine: true, answers: [] }))
  const questions = [...own, ...SAMPLE_QUESTIONS].filter((item) => item.courseId === course.id).map((item) => ({ ...item, lesson: lessons.find((lesson) => lesson.id === item.lessonId) ?? lessons[0] }))
  const notes = DEMO_STUDY_NOTES.filter((note) => note.course === course.code)
  const ownNotes = lessons.flatMap((lesson) => (written[`${course.id}::${lesson.id}`] ?? []).map((note) => ({ ...note, lesson })))
  const views = {
    lessons: () => <RoomLessons lessons={lessons} next={next && { ...next, note: next.facts[0], started: next !== lessons[0] }} />,
    quizzes: () => (
      <RoomPanel title={TEXT.quizzes} empty={quizzes.length === 0 && TEXT.noQuizzes} icon={QuizIcon}>
        <ul>
          {quizzes.map((quiz) => {
            const own = attempts.filter((attempt) => attempt.quizId === quiz.id)
            return (
              <RoomRow
                key={quiz.id}
                mark={<QuizIcon />}
                look={own.length > 0 && 'done'}
                title={t(quiz.title)}
                href={`#/quizzes/${quiz.id}`}
                facts={[fill(t(TEXT.questions), { count: n(quiz.questions.length) }), minutes(quiz.durationMinutes)]}
                state={own.length > 0 ? fill(t(TEXT.best), { score: n(Math.max(...own.map((attempt) => attempt.percentage))) }) : t(TEXT.untaken)}
                tone={own.length > 0 && 'good'}
                action={t(own.length > 0 ? TEXT.again : TEXT.take)}
              />
            )
          })}
        </ul>
      </RoomPanel>
    ),
    files: () => (
      <RoomPanel title={TEXT.files}>
        <ul>
          {getClassroomCourseById(course.id).materials.map((file) => (
            <RoomRow
              key={file.id}
              mark={<BookOpenIcon />}
              title={t(file.name)}
              href={`${import.meta.env.BASE_URL}${file.path}`}
              download={file.fileName}
              facts={[t(file.fileType), file.fileSize]}
              action={t(TEXT.download)}
            />
          ))}
        </ul>
      </RoomPanel>
    ),
    notes: () => (
      <RoomPanel title={TEXT.notes} empty={notes.length + ownNotes.length === 0 && TEXT.noNotes}>
        <ul>
          {ownNotes.map((note) => (
            <li key={note.id} className="dashboard__note">
              <h3>
                <a href={note.lesson.href}>{t(note.lesson.title)}</a>
              </h3>
              <p className="dashboard__own">{note.content}</p>
              <p className="dashboard__code">{date(note.updatedAt)}</p>
            </li>
          ))}
          {notes.map((note) => (
            <li key={note.id} className="dashboard__note">
              <h3>{t(note.title)}</h3>
              <p>{t(note.excerpt)}</p>
              <p className="dashboard__code">{t(note.updatedAt)}</p>
            </li>
          ))}
        </ul>
      </RoomPanel>
    ),
    questions: () => (
      <QuestionBoard
        key={course.id}
        lessons={lessons}
        first={next?.id}
        draft={`demo-${course.id}`}
        items={questions}
        hint={TEXT.askHint}
        onAsk={(lessonId, text) => setAsked((old) => [{ id: `own-${Date.now()}`, courseId: course.id, lessonId, text, at: new Date().toISOString() }, ...old])}
        own={(item) =>
          asked.some((row) => row.id === item.id) && (
            <div>
              <button type="button" className="btn btn-secondary" onClick={() => setAsked((old) => old.filter((row) => row.id !== item.id))}>
                {t(TEXT.remove)}
              </button>
            </div>
          )
        }
      />
    ),
  }
  return (
    <CourseRoom
      base="#/dashboard"
      id={course.id}
      part={part}
      title={t(course.title)}
      intro={[course.code, course.bought ? fill(t(TEXT.bought), { day: date(course.bought) }) : fill(t(TEXT.sample), { name: course.instructor })].join(' · ')}
      progress={{ done: lessons.filter((lesson) => lesson.done).length, total: lessons.length }}
      notice={notice}
      views={views}
    />
  )
}
