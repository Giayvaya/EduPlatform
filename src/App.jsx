import { useEffect, useState } from 'react'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import HomePage from './pages/HomePage'
import CoursesPage from './pages/CoursesPage'
import StudentDashboard from './pages/StudentDashboard'
import ClassroomPage from './pages/ClassroomPage'
import QuizzesPage from './pages/QuizzesPage'
import './App.css'

function parseRouteFromHash() {
  const hash = window.location.hash || '#/'

  if (hash === '#/courses') {
    return { page: 'courses' }
  }

  if (hash === '#/dashboard') {
    return { page: 'dashboard' }
  }

  if (hash.startsWith('#/classroom')) {
    const parts = hash
      .replace(/^#\/classroom\/?/, '')
      .split('/')
      .filter(Boolean)
    return {
      page: 'classroom',
      courseId: parts[0] ? decodeURIComponent(parts[0]) : '',
      lessonId: parts[1] ? decodeURIComponent(parts[1]) : null,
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

    const quizId = decodeURIComponent(parts[0])
    if (parts[1] === 'take') {
      return { page: 'quizzes', mode: 'take', quizId, attemptId: null }
    }
    if (parts[1] === 'result') {
      return {
        page: 'quizzes',
        mode: 'result',
        quizId,
        attemptId: parts[2] ? decodeURIComponent(parts[2]) : null,
      }
    }
    return { page: 'quizzes', mode: 'instructions', quizId, attemptId: null }
  }

  return { page: 'home' }
}

export default function App() {
  const [route, setRoute] = useState(parseRouteFromHash)

  // Keep route state synced with browser back/forward navigation
  useEffect(() => {
    const handleHashChange = () => {
      setRoute(parseRouteFromHash())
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

    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash
    }
    setRoute({ page: 'quizzes', mode, quizId, attemptId })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Dedicated Quiz & Examination System
  if (route.page === 'quizzes') {
    return (
      <QuizzesPage
        mode={route.mode}
        quizId={route.quizId}
        attemptId={route.attemptId}
        onNavigateQuizzes={handleNavigateQuizzes}
        onBackToDashboard={() => handleNavigate('dashboard')}
        onGoToCourses={() => handleNavigate('courses')}
      />
    )
  }

  // Dedicated Online Classroom view
  if (route.page === 'classroom') {
    return (
      <ClassroomPage
        courseId={route.courseId}
        lessonId={route.lessonId}
        onSelectLessonRoute={handleOpenClassroom}
        onBackToMyCourses={() => handleNavigate('dashboard')}
        onBackToCatalog={() => handleNavigate('courses')}
      />
    )
  }

  // Dedicated Student Dashboard uses its own LMS sidebar layout
  if (route.page === 'dashboard') {
    return (
      <StudentDashboard
        onBackToHome={() => handleNavigate('home')}
        onOpenClassroom={handleOpenClassroom}
        onOpenQuizzes={() => handleNavigateQuizzes('dashboard')}
      />
    )
  }

  return (
    <div className="app">
      <Navbar currentPage={route.page} onNavigate={handleNavigate} />
      <main className="app__main">
        {route.page === 'courses' ? (
          <CoursesPage onOpenClassroom={handleOpenClassroom} />
        ) : (
          <HomePage />
        )}
      </main>
      <Footer onNavigate={handleNavigate} />
    </div>
  )
}
