import { useEffect, useState } from 'react'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import HomePage from './pages/HomePage'
import CoursesPage from './pages/CoursesPage'
import DashboardPage from './pages/DashboardPage'
import ClassroomPage from './pages/ClassroomPage'
import QuizzesPage from './pages/QuizzesPage'
import CheckoutPage from './pages/CheckoutPage'
import PaymentConfirmationPage from './pages/PaymentConfirmationPage'
import StudyPages, { isStudyPage } from './study'
import { L, useLang } from './lib/lang'
import './App.css'

const NOTICE = L(
  'ဒါက စမ်းသပ်ဝဘ်ဆိုက်ပါ။ ကျောင်းသားလက်ခံတာ၊ ငွေလက်ခံတာ မလုပ်သေးပါဘူး။',
  'Preview site. We are not recruiting students or taking payments yet.',
  '시안 사이트입니다. 아직 학생 모집과 결제를 하지 않습니다.',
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
    return { page: 'courses' }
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
          targetElement.scrollIntoView({ behavior: 'smooth' })
        }
      }, 40)
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' })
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
    window.scrollTo({ top: 0, behavior: 'smooth' })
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

    if (mode === 'result' && window.location.hash.endsWith('/take')) {
      // Going back from the result must not start the quiz again.
      window.location.replace(targetHash)
    } else if (window.location.hash !== targetHash) {
      window.location.hash = targetHash
    }
    setRoute({ page: 'quizzes', mode, quizId, attemptId })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleOpenCheckout = (courseSlug) => {
    const encodedSlug = encodeURIComponent(courseSlug)
    const targetHash = `#/checkout/${encodedSlug}`

    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash
    }
    setRoute({ page: 'checkout', courseSlug })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleOpenReceipt = (transactionId) => {
    const encodedTxn = encodeURIComponent(transactionId)
    const targetHash = `#/checkout/receipt/${encodedTxn}`

    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash
    }
    setRoute({ page: 'receipt', transactionId })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const pages = {
    home: () => <HomePage />,
    courses: () => <CoursesPage onOpenClassroom={handleOpenClassroom} />,
    dashboard: () => (
      <DashboardPage
        onNavigate={handleNavigate}
        onOpenClassroom={handleOpenClassroom}
        onOpenCheckout={handleOpenCheckout}
      />
    ),
    classroom: () => (
      <ClassroomPage
        courseId={route.courseId}
        lessonId={route.lessonId}
        onSelectLessonRoute={handleOpenClassroom}
        onBackToMyCourses={() => handleNavigate('dashboard')}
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
    checkout: () => (
      <CheckoutPage
        courseSlug={route.courseSlug}
        onNavigate={handleNavigate}
        onOpenClassroom={handleOpenClassroom}
        onOpenReceipt={handleOpenReceipt}
      />
    ),
    receipt: () => (
      <PaymentConfirmationPage
        transactionId={route.transactionId}
        onOpenClassroom={handleOpenClassroom}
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
      <Navbar route={route} onNavigate={handleNavigate} />
      <main id="main" className="app__main" tabIndex={-1}>
        {pages[route.page]()}
      </main>
      <Footer onNavigate={handleNavigate} />
    </div>
  )
}
