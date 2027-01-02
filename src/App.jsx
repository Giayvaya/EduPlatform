import { useEffect, useState } from 'react'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import HomePage from './pages/HomePage'
import BuyPage from './pages/BuyPage'
import CoursePage from './pages/CoursePage'
import CoursesPage from './pages/CoursesPage'
import DashboardPage from './pages/DashboardPage'
import ClassroomPage from './pages/ClassroomPage'
import QuizzesPage from './pages/QuizzesPage'
import AnnouncementsPage from './pages/AnnouncementsPage'
import PlannedCoursePage from './pages/PlannedCoursePage'
import TeacherPage from './pages/TeacherPage'
import StudyPages, { isStudyPage } from './study'
import { findCourse } from './data/courses'
import { useSession } from './lib/account'
import { L, useLang } from './lib/lang'
import './App.css'

const NOTICE = L(
  'စမ်းသပ်ဆဲ ဝဘ်ဆိုက်ပါ။ ကျောင်းသားလက်ခံတာနဲ့ ငွေလက်ခံတာ မစသေးပါဘူး။',
  'This is a preview. Enrolment and payments aren’t open yet.',
  '미리보기 사이트입니다. 수강생 모집과 결제는 아직 시작하지 않았습니다.',
)
const SIGNED_OUT = L(
  'စက် ၂ လုံးအထိပဲ အကောင့်ဝင်ထားလို့ရပါတယ်။ ဒါကြောင့် မသုံးတာ အကြာဆုံးစက်ကနေ အကောင့်ထွက်ပေးထားပါတယ်။',
  'You can stay signed in on up to 2 devices, so we signed out the one you haven’t used for the longest time.',
  '최대 2대의 기기에서 로그인할 수 있어, 가장 오래 사용하지 않은 기기를 로그아웃했습니다.',
)
const SKIP = L('အဓိကအကြောင်းအရာသို့', 'Skip to content', '본문으로 이동')

/** A broken address such as "%zz" is used as it is instead of stopping the page. */
function decode(part) {
  try {
    return decodeURIComponent(part)
  } catch {
    return part
  }
}

/** Pages that were joined with another one. Old links and bookmarks go to where their content is now. */
const MOVED = [
  [/^#\/plans\/?(?=\?|$)/, '#/courses'],
  [/^#\/course(?=\/|\?|$)/, '#/courses'],
  [/^#\/teachers(?=\/|\?|$)/, '#/courses'],
  [/^#\/checkout\/receipt(\/.*)?$/, '#/learn/purchases'],
  [/^#\/checkout(?=\/|\?|$)/, '#/courses'],
  [/^#\/quizzes\/?(?=\?|$)/, '#/dashboard'],
  [/^#\/free(?=\/|\?|$)/, '#/courses'],
]

function currentHash() {
  const hash = window.location.hash || '#/'
  const [from, to] = MOVED.find(([old]) => old.test(hash)) ?? []
  if (!from) return hash
  const next = hash.replace(from, to)
  window.history.replaceState(null, '', next)
  return next
}

function parseRouteFromHash() {
  const hash = currentHash()

  if (/^#\/courses(\?|\/|$)/.test(hash)) {
    // #/courses, #/courses/<course>, #/courses/<course>/buy and #/courses/teacher/<teacher>
    const [path] = hash.split('?')
    const [first, second] = path.split('/').slice(2).filter(Boolean).map(decode)
    return first === 'teacher' && second ? { page: 'courses', teacher: second } : { page: 'courses', course: first, buying: second === 'buy' }
  }

  if (/^#\/dashboard(\?|\/|$)/.test(hash)) {
    return { page: 'dashboard' }
  }

  if (hash.startsWith('#/announcements')) {
    const parts = hash
      .replace(/^#\/announcements\/?/, '')
      .split(/[/?]/)
      .filter(Boolean)
    return {
      page: 'announcements',
      announcementId: parts[0] ? decode(parts[0]) : null,
    }
  }

  if (hash.startsWith('#/classroom')) {
    const parts = hash
      .replace(/^#\/classroom\/?/, '')
      .split('/')
      .filter(Boolean)
    return {
      page: 'classroom',
      courseId: parts[0] ? decode(parts[0]) : '',
      lessonId: parts[1] ? decode(parts[1]) : null,
    }
  }

  if (hash.startsWith('#/quizzes')) {
    const parts = hash
      .replace(/^#\/quizzes\/?/, '')
      .split('/')
      .filter(Boolean)

    const quizId = parts[0] ? decode(parts[0]) : ''
    if (parts[1] === 'take') {
      return { page: 'quizzes', mode: 'take', quizId, attemptId: null }
    }
    if (parts[1] === 'result') {
      return {
        page: 'quizzes',
        mode: 'result',
        quizId,
        attemptId: parts[2] ? decode(parts[2]) : null,
      }
    }
    return { page: 'quizzes', mode: 'instructions', quizId, attemptId: null }
  }

  const name = hash.replace(/^#\/?/, '').split(/[/?]/)[0]
  if (isStudyPage(name)) {
    return { page: 'study', name }
  }

  return { page: 'home' }
}

export default function App() {
  const [route, setRoute] = useState(parseRouteFromHash)
  const { t } = useLang()
  const { signedOut, user } = useSession()
  const [section, setSection] = useState(null) // The part of the home page that was asked for: { id }.

  // Keep route state synced with browser back/forward navigation
  useEffect(() => {
    const handleHashChange = () => {
      const next = parseRouteFromHash()
      setRoute(next)
      if (next.page !== 'home') setSection(null)
      // The feature pages move the view themselves (see src/study).
      if (window.location.hash.startsWith('#/') && next.page !== 'study') {
        window.scrollTo({ top: 0, behavior: 'instant' })
      }
    }

    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  // The dashboard without an account is an example. A student has a real one.
  const ownDashboard = route.page === 'dashboard' && user?.role === 'student'
  useEffect(() => {
    if (ownDashboard) window.location.replace('#/learn')
  }, [ownDashboard])

  const handleNavigate = (page, sectionId = null) => {
    const targetHash =
      page === 'courses'
        ? '#/courses'
        : page === 'dashboard'
          ? '#/dashboard'
          : '#/'

    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash
    }
    setRoute({ page })
    // The home page moves to the section itself, because its courses arrive later.
    setSection(sectionId && { id: sectionId })
    if (!sectionId) window.scrollTo({ top: 0 })
  }

  const handleOpenClassroom = (courseId, lessonId = null) => {
    const encodedCourse = encodeURIComponent(courseId)
    const targetHash = lessonId
      ? `#/classroom/${encodedCourse}/${encodeURIComponent(lessonId)}`
      : `#/classroom/${encodedCourse}`

    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash
    }
    setRoute({ page: 'classroom', courseId, lessonId })
    window.scrollTo({ top: 0 })
  }

  const handleNavigateQuizzes = (mode, quizId, attemptId = null) => {
    let targetHash = `#/quizzes/${encodeURIComponent(quizId)}`
    if (mode === 'take') {
      targetHash = `#/quizzes/${encodeURIComponent(quizId)}/take`
    } else if (mode === 'result' && attemptId) {
      targetHash = `#/quizzes/${encodeURIComponent(quizId)}/result/${encodeURIComponent(attemptId)}`
    }

    if (window.location.hash.endsWith('/take')) {
      // Leaving goes back to the page before, when that is where the quiz was opened.
      if (mode === 'instructions' && window.history.state?.opened) return window.history.back()
      // Going back later must not start the quiz again.
      window.location.replace(targetHash)
    } else if (window.location.hash !== targetHash) {
      const opened = mode === 'take' && targetHash === `${window.location.hash}/take`
      window.location.hash = targetHash
      if (opened) window.history.replaceState({ opened }, '')
    }
    setRoute({ page: 'quizzes', mode, quizId, attemptId })
    window.scrollTo({ top: 0 })
  }

  const pages = {
    home: () => <HomePage section={section} />,
    courses: () =>
      route.teacher ? (
        <TeacherPage key={route.teacher} slug={encodeURIComponent(route.teacher)} />
      ) : route.course && route.buying ? (
        <BuyPage key={route.course} slug={encodeURIComponent(route.course)} />
      ) : findCourse(route.course) ? (
        <PlannedCoursePage key={route.course} slug={route.course} />
      ) : route.course ? (
        <CoursePage key={route.course} slug={encodeURIComponent(route.course)} />
      ) : (
        <CoursesPage />
      ),
    dashboard: () => <DashboardPage />,
    classroom: () => (
      <ClassroomPage
        courseId={route.courseId}
        lessonId={route.lessonId}
        onSelectLessonRoute={handleOpenClassroom}
        onBackToMyCourses={() => (window.location.hash = `#/dashboard/course/${encodeURIComponent(route.courseId)}`)}
        onBackToCatalog={() => handleNavigate('courses')}
      />
    ),
    quizzes: () => (
      <QuizzesPage
        mode={route.mode}
        quizId={route.quizId}
        attemptId={route.attemptId}
        onNavigateQuizzes={handleNavigateQuizzes}
        onBackToDashboard={() => handleNavigate('dashboard')}
      />
    ),
    announcements: () => (
      <AnnouncementsPage
        key={route.announcementId ?? 'all'}
        initialAnnouncementId={route.announcementId}
      />
    ),
    study: () => <StudyPages />,
  }

  // Nothing else is on screen while a timed quiz is running.
  if (route.page === 'quizzes' && route.mode === 'take') {
    return <main>{pages.quizzes()}</main>
  }

  return (
    <div className="app">
      <button
        type="button"
        className="app__skip"
        onClick={() => document.getElementById('main')?.focus()}
      >
        {t(SKIP)}
      </button>
      <p className="app__notice">{t(NOTICE)}</p>
      {signedOut > 0 && (
        <p className="app__notice app__notice--devices" role="status">
          {t(SIGNED_OUT)}
        </p>
      )}
      <Navbar route={route} onNavigate={handleNavigate} />
      <main id="main" className="app__main" tabIndex={-1}>
        {pages[route.page]()}
      </main>
      <Footer onNavigate={handleNavigate} />
    </div>
  )
}
