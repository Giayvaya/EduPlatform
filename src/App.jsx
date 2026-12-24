import { useEffect, useState } from 'react'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import HomePage from './pages/HomePage'
import CoursesPage from './pages/CoursesPage'
import StudentDashboard from './pages/StudentDashboard'
import ClassroomPage from './pages/ClassroomPage'
import './App.css'

function parseRouteFromHash() {
  const hash = window.location.hash || '#/'

  if (hash === '#/courses') {
    return { page: 'courses', courseId: null, lessonId: null }
  }

  if (hash === '#/dashboard') {
    return { page: 'dashboard', courseId: null, lessonId: null }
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

  return { page: 'home', courseId: null, lessonId: null }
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
          : '#/'

    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash
    }
    setRoute({ page, courseId: null, lessonId: null })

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
