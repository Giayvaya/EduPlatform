import { useEffect, useState } from 'react'
import CourseCards from '../components/dashboard/CourseCards'
import RecentAnnouncements from '../components/announcements/RecentAnnouncements'
import CourseRoom, { RoomLessons, RoomPanel, RoomRow } from '../components/dashboard/CourseRoom'
import DashboardFrame from '../components/dashboard/DashboardFrame'
import QuestionBoard from '../components/dashboard/QuestionBoard'
import { BookOpenIcon, QuizIcon } from '../components/dashboard/DashboardIcons'
import Facts from '../components/Facts'
import { InfoIcon } from '../components/Icons'
import { clearLessonNotes, getClassroomCourseById, getFlatLessons, loadLessonNotes } from '../data/classroomData'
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
import { useRoute } from '../lib/route'

const TEXT = {
  demo: L('နမူနာ ဒက်ရှ်ဘုတ် -', 'Sample dashboard:', '예시 대시보드:'),
  notice: L(
    'အောက်က တိုးတက်မှု၊ လေ့လာချိန်နဲ့ အစီအစဉ်တွေက နမူနာတွေပါ။ ကိုယ်ပြောင်းလိုက်တာတွေကို ဒီဘရောက်ဇာထဲမှာပဲ သိမ်းထားပါတယ်။',
    'the progress, study time and tasks below are samples. Anything you change is saved only in this browser.',
    '아래 진도, 학습 시간, 할 일은 예시입니다. 변경한 내용은 이 브라우저에만 저장됩니다.',
  ),
  student: L(
    'သင်တန်း ၃ ခု လေ့လာနေတဲ့ နမူနာ ကျောင်းသားရဲ့ ဒက်ရှ်ဘုတ်ကို ကြည့်ရန်',
    'See the dashboard of a sample student with 3 courses',
    '강좌 3개를 수강 중인 예시 학생의 대시보드 보기',
  ),
  due: L('ဒီအပတ် လုပ်ရန်', 'Due this week', '이번 주 할 일'),
  time: L('လေ့လာချိန် (နာရီ)', 'Study time (hours)', '학습 시간 (시간)'),
  goal: L('ပန်းတိုင် {goal} နာရီ၊ လေ့လာပြီး {hours} နာရီ', '{hours} of your {goal}-hour goal', '목표 {goal}시간 중 {hours}시간'),
  notes: L('လေ့လာမှု မှတ်စုများ', 'Study notes', '학습 노트'),
  reset: L('နမူနာကို မူလအတိုင်း ပြန်ထားရန်', 'Reset sample data', '예시 데이터 초기화'),
  resetBody: L(
    'သင်ခန်းစာ၊ အစီအစဉ်၊ ဉာဏ်စမ်းမှတ်တမ်း၊ မှတ်စုနဲ့ မေးခွန်းတွေကို မူလနမူနာအတိုင်း ပြန်ထားပါမယ်။ ကိုယ်တိုင် ရေးထားတာတွေ ပျက်သွားပါမယ်။',
    'This resets lessons, tasks, quiz history, notes and questions to the sample data. Anything you wrote will be deleted.',
    '강의, 할 일, 퀴즈 기록, 노트, 질문이 처음 예시로 돌아갑니다. 직접 작성한 내용은 삭제됩니다.',
  ),
  resetButton: L('ပြန်ထားရန်', 'Reset', '초기화'),
  wasReset: L(
    'သင်ခန်းစာ၊ အစီအစဉ်၊ ဉာဏ်စမ်းမှတ်တမ်း၊ မှတ်စုနဲ့ မေးခွန်းတွေကို မူလအတိုင်း ပြန်ထားပြီးပါပြီ။',
    'Lessons, tasks, quiz history, notes and questions have been reset to the sample data.',
    '강의, 할 일, 퀴즈 기록, 노트, 질문을 처음 예시로 되돌렸습니다.',
  ),
  last: L('နောက်ဆုံး ကြည့်ခဲ့တာ - {day}', 'Last opened: {day}', '최근 학습: {day}'),
  sample: L('နမူနာဆရာ - {name}', 'Sample teacher: {name}', '예시 선생님: {name}'),
  minutes: L('{count} မိနစ်', '{count} min', '{count}분'),
  quizzes: L('ဉာဏ်စမ်းနဲ့ စာမေးပွဲ', 'Quizzes and tests', '퀴즈와 시험'),
  questions: L('မေးခွန်း {count} ခု', '{count} {count|question|questions}', '문제 {count}개'),
  best: L('အကောင်းဆုံး {score}%', 'Best: {score}%', '최고 {score}%'),
  untaken: L('မဖြေရသေးပါ', 'Not taken yet', '풀기 전'),
  take: L('ဖြေရန်', 'Start', '풀기'),
  again: L('ကြည့်ရန်', 'View', '보기'),
  files: L('သင်ခန်းစာ ဖိုင်များ', 'Course materials', '강의 자료'),
  download: L('ဒေါင်းလုဒ်', 'Download', '내려받기'),
  askHint: L(
    'ဒါက နမူနာမို့ မေးခွန်းကို ဘယ်သူ့ဆီမှ မပို့ပါဘူး။ ဒီဘရောက်ဇာထဲမှာပဲ သိမ်းထားပါတယ်။',
    'This is a sample page, so your question isn’t sent to anyone. It’s saved only in this browser.',
    '예시 화면이라 질문은 누구에게도 전송되지 않고 이 브라우저에만 저장됩니다.',
  ),
  remove: L('ဖျက်ရန်', 'Delete', '삭제'),
  noNotes: L('ဒီသင်တန်းအတွက် မှတ်စု မရှိသေးပါဘူး။', 'There are no notes for this course yet.', '이 강좌에는 아직 노트가 없습니다.'),
}

const HEADINGS = {
  courses: {
    title: L('ကိုယ့်ဒက်ရှ်ဘုတ်', 'My dashboard', '내 대시보드'),
    intro: L(
      'သင်တန်းတစ်ခုကို ရွေးပြီး သင်ခန်းစာ၊ ဉာဏ်စမ်း၊ မှတ်စုနဲ့ မေးခွန်းတွေကို ကြည့်ပါ။',
      'Choose a course to open its lessons, quizzes, notes and Q&A.',
      '강좌를 선택하면 강의, 퀴즈, 노트, Q&A를 볼 수 있습니다.',
    ),
  },
  schedule: {
    title: L('အချိန်ဇယား', 'Schedule', '일정'),
    intro: L(
      'ဒီအပတ် အစီအစဉ်နဲ့ လေ့လာချိန်ကို ကြည့်ပါ။',
      'See this week’s tasks and study time.',
      '이번 주 할 일과 학습 시간을 확인하세요.',
    ),
  },
  settings: {
    title: L('ဆက်တင်များ', 'Settings', '설정'),
    intro: L(
      'ဒီမှာ နမူနာ ဒက်ရှ်ဘုတ်ကို စီမံနိုင်ပါတယ်။ အကောင့်နဲ့တော့ ချိတ်ဆက်မထားပါဘူး။',
      'Manage this sample dashboard. It isn’t linked to an account.',
      '예시 대시보드를 관리하는 화면입니다. 계정과는 연결되어 있지 않습니다.',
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
  const { t, n } = useLang()
  // The open part is in the address, so the back button and links work.
  const { id, rest } = useRoute()
  const { payments, closed } = useSession()
  const [lessonIds, , resetLessons] = useStoredIds(DASHBOARD_STORAGE_KEYS.COMPLETED_LESSONS, DEFAULT_LESSONS)
  const [sessionIds, toggleSession, resetSessions] = useStoredIds(DASHBOARD_STORAGE_KEYS.COMPLETED_SESSIONS, DEFAULT_SESSIONS)
  const [asked, setAsked] = useStoredList(DASHBOARD_STORAGE_KEYS.QUESTIONS, NONE, isQuestion)
  const [wasReset, setWasReset] = useState(false)

  const reset = () => {
    resetLessons()
    resetSessions()
    saveQuizAttempts(INITIAL_DEMO_ATTEMPTS)
    clearQuizDrafts()
    clearLessonNotes()
    setAsked(NONE)
    setWasReset(true)
  }

  const notice = (
    <div className="dashboard__notice" role="note">
      <InfoIcon size={18} />
      <p>
        <strong>{t(TEXT.demo)}</strong> {t(TEXT.notice)}
      </p>
      {payments === 'test' && !closed && (
        <a className="dashboard__sample" href="#/sample-student">
          {t(TEXT.student)}
        </a>
      )}
    </div>
  )

  const open = id === 'course' && COURSES.find((course) => course.id === rest[0])
  if (open) return <DemoRoom course={open} part={rest[1]} lessonIds={lessonIds} asked={asked} setAsked={setAsked} />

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
        <button type="button" className="btn btn-secondary" onClick={reset}>
          {t(TEXT.resetButton)}
        </button>
        <p role="status">{wasReset && t(TEXT.wasReset)}</p>
      </div>
    </section>
  )

  const cards = COURSES.map((course) => ({
    id: course.id,
    href: `#/dashboard/course/${course.id}`,
    category: course.category,
    title: course.title,
    facts: [course.code, fill(t(TEXT.last), { day: t(course.lastAccessed) })],
    next: course.lessons.find((lesson) => !lessonIds.includes(lesson.id))?.title,
    done: course.lessons.filter((lesson) => lessonIds.includes(lesson.id)).length,
    total: course.lessons.length,
  }))
  const views = {
    courses: (
      <>
        <CourseCards courses={cards} />
        <RecentAnnouncements />
      </>
    ),
    schedule: (
      <div className="dashboard__side dashboard__side--two">
        {tasksPanel}
        {timePanel}
      </div>
    ),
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
function DemoRoom({ course, part, lessonIds, asked, setAsked }) {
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
      <RoomPanel title={TEXT.quizzes}>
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
      intro={<Facts items={[course.code, fill(t(TEXT.sample), { name: course.instructor })]} />}
      progress={{ done: lessons.filter((lesson) => lesson.done).length, total: lessons.length }}
      views={views}
    />
  )
}
