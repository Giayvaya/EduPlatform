import { Suspense, lazy, useEffect } from 'react'
import BottomNav from './components/BottomNav'
import Footer from './components/Footer'
import Header from './components/Header'
import { ACCOUNTS } from './lib/account'
import { L, useLang } from './lib/lang'
import { useRoute } from './lib/route'
import CourseDetailPage from './pages/CourseDetailPage'
import CoursesPage from './pages/CoursesPage'
import ExamGuidePage from './pages/ExamGuidePage'
import FreeLessonPage from './pages/FreeLessonPage'
import HelpPage from './pages/HelpPage'
import HomePage from './pages/HomePage'
import LevelTestPage from './pages/LevelTestPage'
import TeachersPage from './pages/TeachersPage'

const AccountPages = lazy(() => import('./account'))
const StudentDashboard = lazy(() => import('./pages/StudentDashboard'))
const ACCOUNT_PAGES = ['login', 'join', 'apply', 'learn', 'lesson', 'studio', 'staff', 'work']

const PAGES = {
  home: HomePage,
  courses: CoursesPage,
  course: CourseDetailPage,
  teachers: TeachersPage,
  free: FreeLessonPage,
  'level-test': LevelTestPage,
  exams: ExamGuidePage,
  help: HelpPage,
  ...(ACCOUNTS && Object.fromEntries(ACCOUNT_PAGES.map((name) => [name, AccountPages]))),
}

const NOTICE = L(
  'စမ်းသပ်ပုံစံ ဖြစ်ပါသည်။ ကျောင်းသားခေါ်ယူခြင်း၊ ငွေလက်ခံခြင်း မပြုလုပ်သေးပါ။',
  'Preview site. We are not recruiting students or taking payments yet.',
  '시안 사이트입니다. 아직 학생 모집과 결제를 하지 않습니다.',
)
const SKIP = L('အဓိကအကြောင်းအရာသို့', 'Skip to content', '본문으로 이동')

export default function App() {
  const route = useRoute()
  const { t } = useLang()
  const Page = PAGES[route.page] ?? HomePage

  useEffect(() => {
    // The exam guide scrolls to the chosen exam by itself.
    if (route.page === 'exams' && route.id) return
    window.scrollTo(0, 0)
  }, [route.page, route.id])

  const top = (
    <>
      <button
        type="button"
        className="skip-link"
        onClick={() => document.getElementById('main')?.focus()}
      >
        {t(SKIP)}
      </button>
      <p className="notice">{t(NOTICE)}</p>
    </>
  )

  // The dashboard has its own side menu in place of the site menu and footer.
  if (route.page === 'dashboard') {
    return (
      <>
        {top}
        <Suspense fallback={<div className="wrap page" />}>
          <StudentDashboard />
        </Suspense>
      </>
    )
  }

  return (
    <>
      {top}
      <Header route={route} />
      <main id="main" tabIndex={-1}>
        <Suspense fallback={<div className="wrap page" />}>
          <Page key={`${route.page}/${route.id ?? ''}`} route={route} />
        </Suspense>
      </main>
      <Footer />
      <BottomNav route={route} />
    </>
  )
}
