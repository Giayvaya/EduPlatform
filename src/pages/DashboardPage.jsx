import { useEffect, useState } from 'react'
import CourseLessonModal from '../components/dashboard/CourseLessonModal'
import DashboardSidebar from '../components/dashboard/DashboardSidebar'
import { InfoIcon } from '../components/Icons'
import {
  CATEGORY_NAMES,
  DASHBOARD_COURSE_CATEGORIES,
  DASHBOARD_STORAGE_KEYS,
  DEMO_STUDY_NOTES,
  ENROLLED_COURSES,
  RECENT_ACTIVITY,
  UPCOMING_SCHEDULE,
  WEEKLY_GOAL_HOURS,
  WEEKLY_STUDY_HOURS,
} from '../data/dashboardData'
import {
  INITIAL_DEMO_ATTEMPTS,
  computeQuizSummaryStats,
  loadQuizAttempts,
  saveQuizAttempts,
} from '../data/quizzesData'
import { COURSES, countLessons, findCourse } from '../data/courses'
import { L, fill, useLang } from '../lib/lang'
import {
  clearDemoPurchases,
  formatMmk,
  getDemoCoursePrice,
  loadSuccessfulPurchases,
} from '../lib/payment'
import { useRoute } from '../lib/route'
import './DashboardPage.css'

const TEXT = {
  find: L('သင်တန်း ရှာရန်', 'Find a course', '강좌 찾기'),
  demo: L('နမူနာ ဒက်ရှ်ဘုတ် -', 'Demo dashboard:', '예시 대시보드:'),
  notice: L(
    'အောက်က တိုးတက်မှု၊ လေ့လာချိန်နဲ့ အစီအစဉ်တွေက နမူနာတွေပါ။ အမှတ်အသားတွေကို ဒီဘရောက်ဇာမှာပဲ သိမ်းပါတယ်။',
    'the progress, study time and tasks below are sample data. Your marks are saved only in this browser.',
    '아래 진도, 공부 시간, 할 일은 예시입니다. 표시한 내용은 이 브라우저에만 저장됩니다.',
  ),
  courses: L('လေ့လာနေတဲ့ သင်တန်း', 'Courses in progress', '듣고 있는 강좌'),
  lessons: L('ပြီးသွားတဲ့ သင်ခန်းစာ', 'Lessons completed', '완료한 강의'),
  week: L('ဒီအပတ် လေ့လာချိန်', 'Studied this week', '이번 주 공부'),
  left: L('ကျန်တဲ့ အစီအစဉ်', 'Tasks left', '남은 할 일'),
  hours: L('{hours} နာရီ', '{hours} h', '{hours}시간'),
  myCourses: L('ကိုယ့်သင်တန်းများ', 'My courses', '내 강좌'),
  filter: L('ဘာသာရပ်အလိုက် ရွေးရန်', 'Filter by subject', '과목으로 고르기'),
  all: L('အားလုံး', 'All', '전체'),
  view: L('ကြည့်ရန်', 'View', '보기'),
  next: L('နောက်တစ်ခု - {lesson}', 'Next: {lesson}', '다음: {lesson}'),
  review: L('ပြန်လေ့လာရန် - {lesson}', 'Review: {lesson}', '복습: {lesson}'),
  done: L('သင်ခန်းစာ {total} ခုထဲက {done} ခု ({percent}%)', '{done} of {total} lessons ({percent}%)', '강의 {total}개 중 {done}개 ({percent}%)'),
  progress: L('တိုးတက်မှု', 'progress', '진도'),
  due: L('ဒီအပတ် လုပ်ရန်', 'Due this week', '이번 주 할 일'),
  time: L('လေ့လာချိန် (နာရီ)', 'Study time (hours)', '공부 시간 (시간)'),
  goal: L('ပန်းတိုင် {goal} နာရီ၊ လေ့လာပြီး {hours} နာရီ', '{hours} of {goal} goal hours', '목표 {goal}시간 중 {hours}시간'),
  quizzes: L('ဉာဏ်စမ်းနှင့် စာမေးပွဲများ', 'Quizzes and exams', '퀴즈와 시험'),
  quizTaken: L('ဖြေပြီးတဲ့ ဉာဏ်စမ်း', 'Quizzes taken', '푼 퀴즈'),
  quizAverage: L('ပျမ်းမျှ ရမှတ်', 'Average score', '평균 점수'),
  quizUpcoming: L('လာမယ့် စာမေးပွဲ', 'Upcoming exams', '예정된 시험'),
  quizOpen: L('ဉာဏ်စမ်းများသို့', 'Open quizzes', '퀴즈 열기'),
  activity: L('လတ်တလော လုပ်ဆောင်မှု', 'Recent activity', '최근 활동'),
  score: L('ရမှတ် {score}%', 'Score {score}%', '점수 {score}%'),
  notes: L('လေ့လာမှု မှတ်စုများ', 'Study notes', '공부 노트'),
  reset: L('နမူနာကို မူလအတိုင်း ပြန်ထားရန်', 'Reset demo data', '예시 데이터 초기화'),
  resetBody: L(
    'သင်ခန်းစာ၊ အစီအစဉ်နဲ့ ဉာဏ်စမ်းမှတ်တမ်းတွေကို မူလနမူနာအတိုင်း ပြန်ထားပါမယ်။',
    'This puts lessons, tasks and quiz history back to the sample data.',
    '강의, 할 일, 퀴즈 기록을 처음 예시로 되돌립니다.',
  ),
  resetButton: L('ပြန်ထားရန်', 'Reset', '초기화'),
  wasReset: L(
    'သင်ခန်းစာ၊ အစီအစဉ်၊ ဉာဏ်စမ်းနဲ့ စမ်းသပ်ဝယ်ယူမှု မှတ်တမ်းတွေကို မူလအတိုင်း ပြန်ထားပြီးပါပြီ။',
    'Lessons, tasks, quiz history, and demo purchases are back to the sample state.',
    '강의, 할 일, 퀴즈 기록, 예시 결제 내역을 처음 상태로 되돌렸습니다.',
  ),
  purchasedTitle: L('ဝယ်ယူထားသော သင်တန်းများ (Demo)', 'Purchased courses (Demo)', '구매한 강좌 (예시)'),
  purchasedEmpty: L(
    'သင်တန်းတစ်ခုမှ စမ်းသပ်ဝယ်ယူထားခြင်း မရှိသေးပါ။ သင်တန်းအစီအစဉ်တွေကို ကြည့်ပြီး စမ်းသပ်ဝယ်ယူမှု လုပ်ကြည့်နိုင်ပါတယ်။',
    'You have not purchased any demo courses yet. Browse course plans to try the simulated checkout.',
    '아직 구매한 예시 강좌가 없습니다. 개설 예정 강좌에서 예시 결제를 체험해 보세요.',
  ),
  browsePlans: L('သင်တန်းအစီအစဉ်များ ကြည့်ရန်', 'Browse course plans', '개설 예정 강좌 보기'),
  openCourse: L('သင်တန်း ဖွင့်ရန်', 'Open course', '강좌 열기'),
  viewReceipt: L('ပြေစာ ကြည့်ရန်', 'View receipt', '영수증 보기'),
  purchasedBadge: L('ဝယ်ယူပြီး (Demo)', 'Purchased (Demo)', '구매 완료 (예시)'),
  unpurchasedTitle: L('မဝယ်ယူရသေးသော သင်တန်းများ', 'Unpurchased courses', '미구매 강좌'),
  lockedBadge: L('အခမဲ့နမူနာသာ ဖွင့်ထား', 'Locked (Free preview open)', '잠김 (무료 미리보기 가능)'),
  freePreview: L('အခမဲ့ နမူနာ', 'Free preview', '무료 미리보기'),
  buyDemo: L('ဝယ်ယူရန် (Demo)', 'Buy Course (Demo)', '강좌 구매 (예시)'),
  pricePending: L('ဈေးနှုန်း မကြေညာသေးပါ', 'Pricing not announced', '가격 미정'),
  historyTitle: L('ဝယ်ယူမှု မှတ်တမ်း (Demo)', 'Purchase history (Demo)', '결제 내역 (예시)'),
  historyEmpty: L(
    'စမ်းသပ်ဝယ်ယူမှု မှတ်တမ်း မရှိသေးပါ။',
    'No demo purchase transactions yet.',
    '아직 예시 결제 내역이 없습니다.',
  ),
  historyOpen: L('မှတ်တမ်းအားလုံး ကြည့်ရန်', 'Open purchase history', '전체 결제 내역 보기'),
  statusSuccess: L('အောင်မြင်သည်', 'Successful', '완료'),
  lessonsCount: L('သင်ခန်းစာ {count} ခု', '{count} lessons', '강의 {count}개'),
}

const HEADINGS = {
  overview: {
    title: L('ကိုယ့်ဒက်ရှ်ဘုတ်', 'My Dashboard', '내 대시보드'),
    intro: L(
      'နောက်သင်ခန်းစာကို ဆက်လေ့လာပြီး ဒီအပတ် လုပ်ရမယ့်အရာတွေကို ကြည့်ပါ။',
      'Pick up your next lesson and see what is due this week.',
      '다음 강의를 이어서 듣고 이번 주 할 일을 확인하세요.',
    ),
  },
  courses: {
    title: L('ကိုယ့်သင်တန်းများ', 'My courses', '내 강좌'),
    intro: L(
      'ဝယ်ယူထားသော သင်တန်းများ၊ လေ့လာနေဆဲ သင်တန်းများနဲ့ မဝယ်ယူရသေးသော သင်တန်းများကို ကြည့်ပါ။',
      'Access your purchased courses, check progress, or preview other courses.',
      '구매한 강좌와 진행 중인 강좌를 확인하고 다른 강좌도 미리 보세요.',
    ),
  },
  purchases: {
    title: L('ဝယ်ယူမှု မှတ်တမ်း', 'Purchase history', '결제 내역'),
    intro: L(
      'စမ်းသပ်ငွေပေးချေမှု မှတ်တမ်းများနဲ့ ပြေစာများကို ပြန်လည်ကြည့်ရှုနိုင်ပါတယ်။',
      'Review your demo transactions and open any receipt.',
      '예시 결제 내역을 확인하고 영수증을 다시 볼 수 있습니다.',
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
  notes: {
    title: L('မှတ်စုများ', 'Notes', '노트'),
    intro: L(
      'နမူနာ မှတ်စုတွေပါ။ ကိုယ်ပိုင်မှတ်စုကို အွန်လိုင်း စာသင်ခန်းမှာ ရေးလို့ရပါတယ်။',
      'These are sample notes. You can write your own in the online classroom.',
      '예시 노트입니다. 내 노트는 온라인 강의실에서 쓸 수 있습니다.',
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
const DEFAULT_LESSONS = defaultIds(ENROLLED_COURSES.flatMap((course) => course.lessons))
const DEFAULT_SESSIONS = defaultIds(UPCOMING_SCHEDULE)

const weekHours = WEEKLY_STUDY_HOURS.reduce((sum, item) => sum + item.hours, 0)
const longestDay = Math.max(...WEEKLY_STUDY_HOURS.map((item) => item.hours))

/** A list of ids that stays in this browser. The classroom uses the same list of lessons. */
function useStoredIds(storageKey, fallback) {
  const [ids, setIds] = useState(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(storageKey))
      return Array.isArray(saved) ? saved : fallback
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

  const toggle = (id) =>
    setIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
  return [ids, toggle, () => setIds(fallback)]
}

export default function DashboardPage({
  onNavigate,
  onOpenClassroom,
  onOpenCheckout,
}) {
  const { t, n, lang, date } = useLang()
  // The open part is in the address, so the back button and links work: #/dashboard/notes
  const { id } = useRoute()
  const tab = Object.hasOwn(HEADINGS, id ?? '') ? id : 'overview'
  const [category, setCategory] = useState(null)
  const [lessonIds, toggleLesson, resetLessons] = useStoredIds(
    DASHBOARD_STORAGE_KEYS.COMPLETED_LESSONS,
    DEFAULT_LESSONS,
  )
  const [sessionIds, toggleSession, resetSessions] = useStoredIds(
    DASHBOARD_STORAGE_KEYS.COMPLETED_SESSIONS,
    DEFAULT_SESSIONS,
  )
  const [attempts, setAttempts] = useState(loadQuizAttempts)
  const [purchases, setPurchases] = useState(loadSuccessfulPurchases)
  const [openCourseId, setOpenCourseId] = useState(null)
  const [wasReset, setWasReset] = useState(false)

  // Sync demo purchases if changed in another browser tab
  useEffect(() => {
    const syncPurchases = () => setPurchases(loadSuccessfulPurchases())
    window.addEventListener('storage', syncPurchases)
    return () => window.removeEventListener('storage', syncPurchases)
  }, [])

  const purchasedSlugs = new Set(purchases.map((item) => item.courseId))
  const purchasedCourses = COURSES.filter((course) =>
    purchasedSlugs.has(course.slug),
  ).map((course) => ({
    ...course,
    purchase: purchases.find((item) => item.courseId === course.slug),
  }))
  const unpurchasedCourses = COURSES.filter(
    (course) => !purchasedSlugs.has(course.slug),
  )

  const courses = ENROLLED_COURSES.map((course) => {
    const completedLessons = course.lessons.filter((lesson) =>
      lessonIds.includes(lesson.id),
    ).length
    return {
      ...course,
      completedLessons,
      totalLessons: course.lessons.length,
      progressPercent: Math.round((completedLessons / course.lessons.length) * 100),
      nextLesson:
        course.lessons.find((lesson) => !lessonIds.includes(lesson.id)) ??
        course.lessons[0],
    }
  })
  const shownCourses = category
    ? courses.filter((course) => course.category === category)
    : courses
  const openCourse = courses.find((course) => course.id === openCourseId)
  const quiz = computeQuizSummaryStats(attempts)
  const tasksLeft = UPCOMING_SCHEDULE.filter(
    (session) => !sessionIds.includes(session.id),
  ).length

  const stats = [
    { label: TEXT.courses, value: n(courses.length) },
    {
      label: TEXT.lessons,
      value: n(courses.reduce((sum, course) => sum + course.completedLessons, 0)),
    },
    { label: TEXT.week, value: fill(t(TEXT.hours), { hours: n(weekHours.toFixed(1)) }) },
    { label: TEXT.left, value: n(tasksLeft) },
  ]

  const quizFacts = [
    { label: TEXT.quizTaken, value: n(`${quiz.completedQuizzesCount}/${quiz.availableCount}`) },
    { label: TEXT.quizAverage, value: `${n(quiz.averageScore)}%` },
    { label: TEXT.quizUpcoming, value: n(quiz.upcomingCount) },
  ]

  const reset = () => {
    resetLessons()
    resetSessions()
    saveQuizAttempts(INITIAL_DEMO_ATTEMPTS)
    setAttempts(INITIAL_DEMO_ATTEMPTS)
    clearDemoPurchases()
    setPurchases([])
    setWasReset(true)
  }

  const purchasedCoursesPanel = (
    <section className="dashboard__panel" aria-labelledby="purchased-courses">
      <div className="dashboard__panel-head">
        <h2 id="purchased-courses">{t(TEXT.purchasedTitle)}</h2>
        <span className="dashboard__pill dashboard__pill--sage">
          {n(purchasedCourses.length)}
        </span>
      </div>

      {purchasedCourses.length > 0 ? (
        <ul>
          {purchasedCourses.map((course) => (
            <li key={course.slug} className="dashboard__course">
              <div className="dashboard__course-top">
                <div>
                  <p className="dashboard__code">
                    {course.code} ·{' '}
                    <span className="dashboard__pill dashboard__pill--sage">
                      {t(TEXT.purchasedBadge)}
                    </span>
                  </p>
                  <h3>{t(course.title)}</h3>
                  <p className="dashboard__summary">
                    {fill(t(TEXT.lessonsCount), {
                      count: n(countLessons(course)),
                    })}
                  </p>
                </div>
                <div className="dashboard__course-actions">
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => onOpenClassroom(course.slug)}
                  >
                    {t(TEXT.openCourse)}
                  </button>
                  {course.purchase && (
                    <a
                      className="btn btn-secondary"
                      href={`#/checkout/receipt/${encodeURIComponent(course.purchase.transactionId)}`}
                    >
                      {t(TEXT.viewReceipt)}
                    </a>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="dashboard__empty-purchases">
          <p>{t(TEXT.purchasedEmpty)}</p>
          <a className="btn btn-primary" href="#/plans">
            {t(TEXT.browsePlans)}
          </a>
        </div>
      )}
    </section>
  )

  const unpurchasedCoursesPanel = (
    <section className="dashboard__panel" aria-labelledby="unpurchased-courses">
      <div className="dashboard__panel-head">
        <h2 id="unpurchased-courses">{t(TEXT.unpurchasedTitle)}</h2>
        <span className="dashboard__pill dashboard__pill--powder">
          {n(unpurchasedCourses.length)}
        </span>
      </div>
      <ul>
        {unpurchasedCourses.map((course) => {
          const demoPrice = getDemoCoursePrice(course.slug)
          return (
            <li key={course.slug} className="dashboard__course">
              <div className="dashboard__course-top">
                <div>
                  <p className="dashboard__code">
                    {course.code} ·{' '}
                    <span className="dashboard__pill dashboard__pill--peach">
                      {t(TEXT.lockedBadge)}
                    </span>
                  </p>
                  <h3>{t(course.title)}</h3>
                  <p className="dashboard__summary">
                    {demoPrice
                      ? formatMmk(demoPrice.amountMmk, lang)
                      : t(TEXT.pricePending)}
                  </p>
                </div>
                <div className="dashboard__course-actions">
                  <a
                    className="btn btn-secondary"
                    href={`#/classroom/${course.slug}`}
                  >
                    {t(TEXT.freePreview)}
                  </a>
                  {demoPrice && (
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => onOpenCheckout(course.slug)}
                    >
                      {t(TEXT.buyDemo)}
                    </button>
                  )}
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )

  const purchaseHistoryPanel = (
    <section className="dashboard__panel" aria-labelledby="purchase-history">
      <div className="dashboard__panel-head">
        <h2 id="purchase-history">{t(TEXT.historyTitle)}</h2>
        <span className="dashboard__pill dashboard__pill--lavender">
          {n(purchases.length)}
        </span>
      </div>

      {purchases.length > 0 ? (
        <ul>
          {purchases.map((record) => {
            const matchedCourse = findCourse(record.courseId)
            const courseLabel = matchedCourse
              ? t(matchedCourse.title)
              : record.courseName
            return (
              <li key={record.transactionId} className="dashboard__purchase-row">
                <div className="dashboard__purchase-info">
                  <p className="dashboard__code">
                    <code>{record.transactionId}</code> ·{' '}
                    <span className="dashboard__pill dashboard__pill--sage">
                      {t(TEXT.statusSuccess)}
                    </span>
                  </p>
                  <h3>{courseLabel}</h3>
                  <p className="dashboard__summary">
                    {record.paymentMethodName} ·{' '}
                    <strong>{formatMmk(record.demoPrice, lang)}</strong> ·{' '}
                    {date(record.purchaseDate)}
                  </p>
                </div>
                <a
                  className="btn btn-secondary"
                  href={`#/checkout/receipt/${encodeURIComponent(record.transactionId)}`}
                >
                  {t(TEXT.viewReceipt)}
                </a>
              </li>
            )
          })}
        </ul>
      ) : (
        <div className="dashboard__empty-purchases">
          <p>{t(TEXT.historyEmpty)}</p>
          <a className="btn btn-secondary" href="#/plans">
            {t(TEXT.browsePlans)}
          </a>
        </div>
      )}
    </section>
  )

  const coursesPanel = (
    <section className="dashboard__panel" aria-labelledby="my-courses">
      <h2 id="my-courses">{t(TEXT.myCourses)}</h2>
      <div className="dashboard__filters" role="group" aria-label={t(TEXT.filter)}>
        {[null, ...DASHBOARD_COURSE_CATEGORIES].map((item) => (
          <button
            key={item ?? 'all'}
            type="button"
            className="dashboard__filter"
            aria-pressed={category === item}
            onClick={() => setCategory(item)}
          >
            {t(item ? (CATEGORY_NAMES[item] ?? item) : TEXT.all)}
          </button>
        ))}
      </div>
      <ul>
        {shownCourses.map((course) => (
          <li key={course.id} className="dashboard__course">
            <div className="dashboard__course-top">
              <div>
                <p className="dashboard__code">{course.code}</p>
                <h3>{t(course.title)}</h3>
                {tab === 'courses' && (
                  <p className="dashboard__summary">{t(course.summary)}</p>
                )}
              </div>
              <button
                type="button"
                className="btn btn-secondary"
                aria-label={`${t(TEXT.view)}: ${t(course.title)}`}
                onClick={() => setOpenCourseId(course.id)}
              >
                {t(TEXT.view)}
              </button>
            </div>
            <div
              className="dashboard__bar"
              role="progressbar"
              aria-label={`${t(course.title)} ${t(TEXT.progress)}`}
              aria-valuenow={course.progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <span style={{ width: `${course.progressPercent}%` }} />
            </div>
            <div className="dashboard__course-meta">
              <a
                className="dashboard__next"
                href={`#/classroom/${course.id}/${course.nextLesson.id}`}
              >
                {fill(t(course.progressPercent === 100 ? TEXT.review : TEXT.next), {
                  lesson: t(course.nextLesson.title),
                })}
              </a>
              <span>
                {fill(t(TEXT.done), {
                  done: n(course.completedLessons),
                  total: n(course.totalLessons),
                  percent: n(course.progressPercent),
                })}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )

  const notesPanel = (
    <section className="dashboard__panel" aria-labelledby="notes">
      <h2 id="notes">{t(TEXT.notes)}</h2>
      <ul>
        {DEMO_STUDY_NOTES.map((note) => (
          <li key={note.id} className="dashboard__note">
            <h3>{t(note.title)}</h3>
            <p>{t(note.excerpt)}</p>
            <p className="dashboard__code">
              {note.course} · {t(note.updatedAt)}
            </p>
          </li>
        ))}
      </ul>
    </section>
  )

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
      <p className="dashboard__goal">
        {fill(t(TEXT.goal), {
          hours: n(weekHours.toFixed(1)),
          goal: n(WEEKLY_GOAL_HOURS),
        })}
      </p>
    </section>
  )

  const quizPanel = (
    <section className="dashboard__panel" aria-labelledby="quizzes">
      <h2 id="quizzes">{t(TEXT.quizzes)}</h2>
      <dl className="dashboard__facts">
        {quizFacts.map((fact) => (
          <div key={fact.label.en}>
            <dt>{t(fact.label)}</dt>
            <dd>{fact.value}</dd>
          </div>
        ))}
      </dl>
      <a className="btn btn-secondary dashboard__wide" href="#/quizzes">
        {t(TEXT.quizOpen)}
      </a>
    </section>
  )

  const activityPanel = (
    <section className="dashboard__panel" aria-labelledby="activity">
      <h2 id="activity">{t(TEXT.activity)}</h2>
      <ul>
        {RECENT_ACTIVITY.map((item) => (
          <li key={item.id} className="dashboard__activity">
            <p>{t(item.title)}</p>
            <p className="dashboard__code">
              {item.course} · {t(item.date)}
              {item.score && ` · ${fill(t(TEXT.score), { score: n(item.score) })}`}
            </p>
          </li>
        ))}
      </ul>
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

  const views = {
    overview: (
      <>
        <dl className="dashboard__stats">
          {stats.map((stat) => (
            <div key={stat.label.en} className="dashboard__stat">
              <dt>{t(stat.label)}</dt>
              <dd>{stat.value}</dd>
            </div>
          ))}
        </dl>
        <div className="dashboard__layout">
          <div className="dashboard__side">
            {purchasedCoursesPanel}
            {coursesPanel}
            {notesPanel}
          </div>
          <div className="dashboard__side">
            {tasksPanel}
            {timePanel}
            {quizPanel}
            {purchaseHistoryPanel}
            {activityPanel}
          </div>
        </div>
      </>
    ),
    courses: (
      <div className="dashboard__side">
        {purchasedCoursesPanel}
        {unpurchasedCoursesPanel}
        {coursesPanel}
      </div>
    ),
    purchases: purchaseHistoryPanel,
    schedule: (
      <div className="dashboard__side">
        {tasksPanel}
        {timePanel}
      </div>
    ),
    notes: notesPanel,
    settings: settingsPanel,
  }

  return (
    <div className="dashboard">
      <section className="dashboard__header">
        <div className="container dashboard__header-inner">
          <div>
            <h1 className="dashboard__title">{t(HEADINGS[tab].title)}</h1>
            <p className="dashboard__intro">{t(HEADINGS[tab].intro)}</p>
          </div>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onNavigate('courses')}
          >
            {t(TEXT.find)}
          </button>
        </div>
      </section>

      <section className="dashboard__body">
        <div className="container">
          <div className="dashboard__notice" role="note">
            <InfoIcon size={18} />
            <p>
              <strong>{t(TEXT.demo)}</strong> {t(TEXT.notice)}
            </p>
          </div>

          <div className="dashboard__shell">
            <DashboardSidebar active={tab} />
            <div className="dashboard__content">{views[tab]}</div>
          </div>
        </div>
      </section>

      {openCourse && (
        <CourseLessonModal
          course={openCourse}
          completedLessonIds={lessonIds}
          onToggleLesson={toggleLesson}
          onOpenClassroom={(course) => onOpenClassroom(course.id, course.nextLesson.id)}
          onClose={() => setOpenCourseId(null)}
        />
      )}
    </div>
  )
}
