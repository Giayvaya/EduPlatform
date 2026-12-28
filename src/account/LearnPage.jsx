import { useEffect, useState } from 'react'
import CourseCards, { CardsLoading } from '../components/dashboard/CourseCards'
import { RoomLoading, RoomPanel, RoomRow } from '../components/dashboard/CourseRoom'
import DashboardFrame from '../components/dashboard/DashboardFrame'
import { BookOpenIcon, ReceiptIcon } from '../components/dashboard/DashboardIcons'
import { SHARED, categoryOf, priceOf, timeLeft } from '../data/catalogue'
import { call, refreshSession, useApi, useSession } from '../lib/account'
import { L, fill, useLang } from '../lib/lang'
import { findPaymentMethod } from '../lib/payment'
import FirstSteps from './FirstSteps'
import { ErrorNote, Loaded } from './Form'
import MyCourse from './MyCourse'
import Receipt from './Receipt'
import { NAMED, ROLES } from './words'

const TEXT = {
  mine: L('ကိုယ့်သင်တန်းများ', 'My courses', '내 강좌'),
  none: L(
    'သင်တန်း မရှိသေးပါဘူး။ ဝယ်ထားတဲ့ သင်တန်းတွေက ဒီနေရာမှာ ပေါ်လာပါမယ်။',
    'You have no courses yet. Courses you buy will appear here.',
    '아직 강좌가 없습니다. 구매한 강좌는 여기에 표시됩니다.',
  ),
  browse: L('သင်တန်းများ ကြည့်ရန်', 'View courses', '강좌 둘러보기'),
  history: L('ဝယ်ယူမှု မှတ်တမ်း', 'Purchases', '구매 내역'),
  noHistory: L('ဝယ်ထားတာ မရှိသေးပါဘူး။', 'You haven’t bought anything yet.', '아직 구매한 강좌가 없습니다.'),
  test: L('စမ်းသပ်ငွေပေးချေမှု', 'Test payment', '테스트 결제'),
  receipt: L('ပြေစာ', 'Receipt', '영수증'),
  opening: L('ဖွင့်နေပါတယ်…', 'Loading…', '불러오는 중…'),
}

const TABS = {
  courses: {
    href: '#/learn',
    icon: BookOpenIcon,
    label: TEXT.mine,
    title: L('ကိုယ့်ဒက်ရှ်ဘုတ်', 'My dashboard', '내 대시보드'),
    intro: L(
      'သင်တန်းတစ်ခုကို ရွေးပြီး သင်ခန်းစာ၊ ဉာဏ်စမ်း၊ မှတ်စုနဲ့ မေးခွန်းတွေကို ကြည့်ပါ။',
      'Choose a course to open its lessons, quizzes, notes and Q&A.',
      '강좌를 선택하면 강의, 퀴즈, 노트, Q&A를 볼 수 있습니다.',
    ),
    view: Courses,
  },
  purchases: {
    href: '#/learn/purchases',
    icon: ReceiptIcon,
    label: TEXT.history,
    title: TEXT.history,
    intro: L('ဘယ်နေ့က ဘာဝယ်ထားလဲဆိုတာ ကြည့်နိုင်ပါတယ်။', 'See what you bought and when.', '구매한 강좌와 결제 정보를 확인할 수 있습니다.'),
    view: Purchases,
  },
}
const MENU = Object.entries(TABS).map(([id, { href, icon, label }]) => ({ id, href, icon, label }))

/** The student's dashboard: #/learn has the courses, #/learn/course/<course>/<part> is inside one, #/learn/purchases/<number> is a receipt. */
export function LearnPage({ route }) {
  const { t } = useLang()
  const { user } = useSession()
  const list = useApi('/learn')
  const person = { name: fill(t(NAMED), { name: user.name }), role: ROLES[user.role] }
  const [slug, part] = route.rest
  const course = route.id === 'course' && list.data?.courses.find((item) => item.slug === slug)
  if (course) return <MyCourse course={course} data={list.data} part={part} person={person} reload={list.reload} />
  const waiting = !list.data && !list.error
  if (waiting && route.id === 'course') return <RoomLoading base="#/learn" id={slug} part={part} person={person} label={t(TEXT.opening)} />
  const tab = Object.hasOwn(TABS, route.id ?? '') ? route.id : 'courses'
  const { title, intro, view: View } = TABS[tab]
  if (tab === 'purchases' && slug) {
    return (
      <DashboardFrame back={{ href: '#/learn/purchases', name: t(TEXT.history) }} title={t(TEXT.receipt)} sidebar={{ ...person, active: tab, items: MENU }}>
        {waiting ? <CardsLoading label={t(TEXT.opening)} /> : <Loaded from={list}>{(data) => <PurchaseReceipt data={data} id={slug} />}</Loaded>}
      </DashboardFrame>
    )
  }
  return (
    <DashboardFrame title={t(title)} intro={t(intro)} sidebar={{ ...person, active: tab, items: MENU }}>
      {waiting ? <CardsLoading label={t(TEXT.opening)} /> : <Loaded from={list}>{(data) => <View data={data} user={user} />}</Loaded>}
    </DashboardFrame>
  )
}

function Courses({ data, user }) {
  const { t, n } = useLang()
  const { courses, questions } = data
  const guide = user.role === 'student' && <FirstSteps data={data} user={user} />
  if (courses.length === 0) {
    return (
      <>
        {guide}
        <section className="dashboard__panel">
          <h2>{t(TEXT.mine)}</h2>
          <p className="empty">{t(TEXT.none)}</p>
          <div className="actions">
            <a className="button" href="#/courses">
              {t(TEXT.browse)}
            </a>
          </div>
        </section>
      </>
    )
  }
  // The course studied last comes first, and the ended ones stay at the end.
  const cards = [...courses]
    .sort((a, b) => b.active - a.active || (b.watchedAt ?? '').localeCompare(a.watchedAt ?? ''))
    .map((course) => ({
      id: course.slug,
      href: `#/learn/course/${course.slug}`,
      category: categoryOf(course.exam),
      title: course.title,
      facts: [t(course.teacher), course.active ? timeLeft(course.endsAt, { t, n }) : t(SHARED.ended)],
      next: course.next?.title,
      done: course.done,
      total: course.lessons,
      ended: !course.active,
      fresh: questions.filter((row) => row.fresh && row.lesson.slug === course.slug).length,
    }))
  return (
    <>
      {guide}
      <CourseCards courses={cards} />
    </>
  )
}

function PurchaseReceipt({ data: { purchases, courses }, id }) {
  const purchase = purchases.find((row) => String(row.id) === id)
  return <Receipt purchase={purchase} open={courses.some((course) => course.slug === purchase?.slug && course.active)} />
}

function Purchases({ data: { purchases } }) {
  const { t, n, date } = useLang()
  return (
    <RoomPanel title={TEXT.history} only empty={purchases.length === 0 && TEXT.noHistory} icon={ReceiptIcon} action={{ href: '#/courses', label: TEXT.browse }}>
      <ul>
        {purchases.map((row) => (
          <RoomRow
            key={row.id}
            mark={<ReceiptIcon />}
            title={t(row.title)}
            href={`#/learn/purchases/${row.id}`}
            facts={[date(row.at), row.days && fill(t(SHARED.days), { count: n(row.days) }), findPaymentMethod(row.paidWith)?.name, row.method === 'test' && t(TEXT.test)]}
            end={row.amount > 0 && <strong>{priceOf(row.amount, { t, n })}</strong>}
          />
        ))}
      </ul>
    </RoomPanel>
  )
}

/** #/sample-student: the site as a student who has the three sample courses. Works only where payments are tests. */
export function SampleStudentPage() {
  const { t } = useLang()
  const [error, setError] = useState(null)
  useEffect(() => {
    let current = true
    call('/sample-student', {})
      .then(() => refreshSession({ signedOut: 0 }))
      .then(
        () => current && window.location.replace('#/learn'),
        (problem) => current && setError(problem),
      )
    return () => {
      current = false
    }
  }, [])
  return (
    <div className="wrap page account">
      <h1>{t(TABS.courses.title)}</h1>
      {error ? <ErrorNote error={error} /> : <p role="status">{t(TEXT.opening)}</p>}
    </div>
  )
}
