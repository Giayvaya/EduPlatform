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
import CheckoutPage from './pages/CheckoutPage'
import PaymentConfirmationPage from './pages/PaymentConfirmationPage'
import TeacherPage from './pages/TeacherPage'
import StudyPages, { isStudyPage } from './study'
import { useSession } from './lib/account'
import { L, useLang } from './lib/lang'
import './App.css'

const NOTICE = L(
  'ဒါက စမ်းသပ်ဝဘ်ဆိုက်ပါ။ ကျောင်းသားလက်ခံတာ၊ ငွေလက်ခံတာ မလုပ်သေးပါဘူး။',
  'Preview site. We are not recruiting students or taking payments yet.',
  '시안 사이트입니다. 아직 학생 모집과 결제를 하지 않습니다.',
)
const SIGNED_OUT = L(
  'စက် ၂ လုံးအထိပဲ အကောင့်ဝင်ထားလို့ရလို့ အသုံးမပြုတာ အကြာဆုံးစက်ကနေ ထွက်ပေးထားပါတယ်။',
  'You can stay signed in on 2 devices, so the one you used longest ago was signed out.',
  '기기 2대까지 로그인할 수 있어, 가장 오래 쓰지 않은 기기에서 로그아웃했습니다.',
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

function parseRouteFromHash() {
  const hash = window.location.hash || '#/'

  if (/^#\/courses(\?|\/|$)/.test(hash)) {
    // #/courses, #/courses/<course>, #/courses/<course>/buy and #/courses/teacher/<teacher>
    const [first, second] = hash.split('?')[0].split('/').slice(2).filter(Boolean).map(decode)
    return first === 'teacher' && second ? { page: 'courses', teacher: second } : { page: 'courses', course: first, buying: second === 'buy' }
  }

  if (/^#\/dashboard(\?|\/|$)/.test(hash)) {
    return { page: 'dashboard' }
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

    if (parts.length === 0) {
      return { page: 'quizzes', mode: 'dashboard', quizId: null, attemptId: null }
    }

    const quizId = decode(parts[0])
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

  if (hash.startsWith('#/checkout')) {
    const parts = hash
      .replace(/^#\/checkout\/?/, '')
      .split(/[/?]/)
      .filter(Boolean)
    if (parts[0] === 'receipt') {
      return {
        page: 'receipt',
        transactionId: parts[1] ? decode(parts[1]) : '',
      }
    }
    return {
      page: 'checkout',
      courseSlug: parts[0] ? decode(parts[0]) : '',
    }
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
  const { signedOut } = useSession()

  // Keep route state synced with browser back/forward navigation
  useEffect(() => {
    const handleHashChange = () => {
      const next = parseRouteFromHash()
      setRoute(next)
      // The feature pages move the view themselves (see src/study).
      if (window.location.hash.startsWith('#/') && next.page !== 'study') {
        window.scrollTo({ top: 0, behavior: 'instant' })
      }
    }

    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  const handleNavigate = (page, sectionId = null) => {
    const targetHash =
      page === 'courses'
        ? '#/courses'
        : page === 'dashboard'
          ? '#/dashboard'
          : page === 'quizzes'
            ? '#/quizzes'
            : '#/'

    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash
    }
    setRoute(
      page === 'quizzes'
        ? { page: 'quizzes', mode: 'dashboard', quizId: null, attemptId: null }
        : { page },
    )

    if (page === 'home' && sectionId) {
      // Wait for HomePage to render before scrolling to the section
      setTimeout(() => {
        const targetElement = document.getElementById(sectionId)
        if (targetElement) {
          targetElement.scrollIntoView()
        }
      }, 40)
    } else {
      window.scrollTo({ top: 0 })
    }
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

  const handleNavigateQuizzes = (mode = 'dashboard', quizId = null, attemptId = null) => {
    let targetHash = '#/quizzes'
    if (mode === 'instructions' && quizId) {
      targetHash = `#/quizzes/${encodeURIComponent(quizId)}`
    } else if (mode === 'take' && quizId) {
      targetHash = `#/quizzes/${encodeURIComponent(quizId)}/take`
    } else if (mode === 'result' && quizId && attemptId) {
      targetHash = `#/quizzes/${encodeURIComponent(quizId)}/result/${encodeURIComponent(attemptId)}`
    }

    if (window.location.hash.endsWith('/take')) {
      // Going back later must not start the quiz again.
      window.location.replace(targetHash)
    } else if (window.location.hash !== targetHash) {
      window.location.hash = targetHash
    }
    setRoute({ page: 'quizzes', mode, quizId, attemptId })
    window.scrollTo({ top: 0 })
  }

  const pages = {
    home: () => <HomePage />,
    courses: () =>
      route.teacher ? (
        <TeacherPage key={route.teacher} slug={encodeURIComponent(route.teacher)} />
      ) : route.course && route.buying ? (
        <BuyPage key={route.course} slug={encodeURIComponent(route.course)} />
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
        onGoToCourses={() => handleNavigate('courses')}
      />
    ),
    checkout: () => <CheckoutPage key={route.courseSlug} courseSlug={route.courseSlug} />,
    receipt: () => <PaymentConfirmationPage transactionId={route.transactionId} />,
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
