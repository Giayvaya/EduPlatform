import { useEffect, useState } from 'react'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import HomePage from './pages/HomePage'
import CoursesPage from './pages/CoursesPage'
import StudentDashboard from './pages/StudentDashboard'
import './App.css'

function getPageFromHash() {
  if (window.location.hash === '#/courses') return 'courses'
  if (window.location.hash === '#/dashboard') return 'dashboard'
  return 'home'
}

export default function App() {
  const [currentPage, setCurrentPage] = useState(getPageFromHash)

  // Keep page state synced with browser back/forward navigation
  useEffect(() => {
    const handleHashChange = () => {
      setCurrentPage(getPageFromHash())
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
    setCurrentPage(page)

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

  // Dedicated Student Dashboard uses its own LMS sidebar layout
  if (currentPage === 'dashboard') {
    return <StudentDashboard onBackToHome={() => handleNavigate('home')} />
  }

  return (
    <div className="app">
      <Navbar currentPage={currentPage} onNavigate={handleNavigate} />
      <main className="app__main">
        {currentPage === 'courses' ? <CoursesPage /> : <HomePage />}
      </main>
      <Footer onNavigate={handleNavigate} />
    </div>
  )
}
