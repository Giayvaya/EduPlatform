import { useState } from 'react'
import { CloseIcon, LogoMark, MenuIcon } from './Icons'
import './Navbar.css'

export default function Navbar({ currentPage, onNavigate }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleNavClick = (event, page, sectionId = null) => {
    event.preventDefault()
    setMobileMenuOpen(false)
    onNavigate(page, sectionId)
  }

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <a
          href="#/"
          className="navbar__brand"
          aria-label="EduPlatform Home"
          onClick={(event) => handleNavClick(event, 'home')}
        >
          <LogoMark size={30} />
          <span className="navbar__brand-text">
            Edu<span>Platform</span>
          </span>
        </a>

        <nav className="navbar__nav" aria-label="Primary navigation">
          <ul className="navbar__links">
            <li>
              <a
                href="#/"
                className={`navbar__link ${
                  currentPage === 'home' ? 'navbar__link--active' : ''
                }`}
                aria-current={currentPage === 'home' ? 'page' : undefined}
                onClick={(event) => handleNavClick(event, 'home')}
              >
                Home
              </a>
            </li>
            <li>
              <a
                href="#/courses"
                className={`navbar__link ${
                  currentPage === 'courses' ? 'navbar__link--active' : ''
                }`}
                aria-current={currentPage === 'courses' ? 'page' : undefined}
                onClick={(event) => handleNavClick(event, 'courses')}
              >
                Courses
              </a>
            </li>
            <li>
              <a
                href="#/dashboard"
                className={`navbar__link ${
                  currentPage === 'dashboard' ? 'navbar__link--active' : ''
                }`}
                aria-current={currentPage === 'dashboard' ? 'page' : undefined}
                onClick={(event) => handleNavClick(event, 'dashboard')}
              >
                Dashboard
              </a>
            </li>
            <li>
              <a
                href="#categories"
                className="navbar__link"
                onClick={(event) => handleNavClick(event, 'home', 'categories')}
              >
                Categories
              </a>
            </li>
            <li>
              <a
                href="#why-choose"
                className="navbar__link"
                onClick={(event) => handleNavClick(event, 'home', 'why-choose')}
              >
                Why EduPlatform
              </a>
            </li>
          </ul>
        </nav>

        <div className="navbar__actions">
          <a
            href="#/courses"
            className="btn btn-ghost"
            onClick={(event) => handleNavClick(event, 'courses')}
          >
            Sign In
          </a>
          <a
            href="#/courses"
            className="btn btn-primary"
            onClick={(event) => handleNavClick(event, 'courses')}
          >
            Browse Courses
          </a>
        </div>

        <button
          type="button"
          className="navbar__menu-toggle"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-label={
            mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'
          }
        >
          {mobileMenuOpen ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="navbar__mobile-drawer">
          <div className="container navbar__mobile-content">
            <ul className="navbar__mobile-links">
              <li>
                <a
                  href="#/"
                  className={`navbar__mobile-link ${
                    currentPage === 'home' ? 'navbar__mobile-link--active' : ''
                  }`}
                  onClick={(event) => handleNavClick(event, 'home')}
                >
                  Home
                </a>
              </li>
              <li>
                <a
                  href="#/courses"
                  className={`navbar__mobile-link ${
                    currentPage === 'courses'
                      ? 'navbar__mobile-link--active'
                      : ''
                  }`}
                  onClick={(event) => handleNavClick(event, 'courses')}
                >
                  Courses
                </a>
              </li>
              <li>
                <a
                  href="#/dashboard"
                  className={`navbar__mobile-link ${
                    currentPage === 'dashboard'
                      ? 'navbar__mobile-link--active'
                      : ''
                  }`}
                  onClick={(event) => handleNavClick(event, 'dashboard')}
                >
                  Dashboard
                </a>
              </li>
              <li>
                <a
                  href="#categories"
                  className="navbar__mobile-link"
                  onClick={(event) =>
                    handleNavClick(event, 'home', 'categories')
                  }
                >
                  Categories
                </a>
              </li>
              <li>
                <a
                  href="#why-choose"
                  className="navbar__mobile-link"
                  onClick={(event) =>
                    handleNavClick(event, 'home', 'why-choose')
                  }
                >
                  Why EduPlatform
                </a>
              </li>
            </ul>
            <div className="navbar__mobile-actions">
              <a
                href="#/courses"
                className="btn btn-secondary"
                onClick={(event) => handleNavClick(event, 'courses')}
              >
                Sign In
              </a>
              <a
                href="#/courses"
                className="btn btn-primary"
                onClick={(event) => handleNavClick(event, 'courses')}
              >
                Browse Courses
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
