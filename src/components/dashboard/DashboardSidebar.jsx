import { CloseIcon, LogoMark, MenuIcon } from '../Icons'
import {
  BookOpenIcon,
  CalendarIcon,
  DashboardIcon,
  HomeReturnIcon,
  NotesIcon,
  QuizIcon,
  SettingsIcon,
} from './DashboardIcons'
import './DashboardSidebar.css'

const SIDEBAR_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: DashboardIcon },
  { id: 'courses', label: 'My Courses', icon: BookOpenIcon },
  { id: 'quizzes', label: 'Quizzes & Exams', icon: QuizIcon },
  { id: 'schedule', label: 'Schedule', icon: CalendarIcon },
  { id: 'notes', label: 'Notes', icon: NotesIcon },
  { id: 'settings', label: 'Settings', icon: SettingsIcon },
]

export default function DashboardSidebar({
  activeTab,
  onSelectTab,
  onBackToHome,
  mobileOpen,
  onToggleMobile,
  studentName,
}) {
  const handleSelect = (tabId) => {
    onSelectTab(tabId)
    if (mobileOpen) {
      onToggleMobile(false)
    }
  }

  return (
    <>
      {/* Mobile Top Bar */}
      <header className="dash-mobile-bar">
        <button
          type="button"
          className="dash-mobile-bar__brand"
          onClick={onBackToHome}
          aria-label="Back to EduPlatform Home"
        >
          <LogoMark size={26} inverted />
          <span>EduPlatform</span>
        </button>

        <button
          type="button"
          className="dash-mobile-bar__toggle"
          onClick={() => onToggleMobile(!mobileOpen)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close dashboard menu' : 'Open dashboard menu'}
        >
          {mobileOpen ? <CloseIcon size={20} /> : <MenuIcon size={20} />}
        </button>
      </header>

      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="dash-sidebar__backdrop"
          onClick={() => onToggleMobile(false)}
          aria-hidden="true"
        />
      )}

      {/* Deep Navy Sidebar */}
      <aside
        className={`dash-sidebar ${mobileOpen ? 'dash-sidebar--open' : ''}`}
        aria-label="Student dashboard navigation"
      >
        <div className="dash-sidebar__top">
          <div className="dash-sidebar__brand">
            <LogoMark size={30} inverted />
            <div className="dash-sidebar__brand-text">
              <span className="dash-sidebar__brand-name">EduPlatform</span>
              <span className="dash-sidebar__brand-sub">Student Portal</span>
            </div>
          </div>

          <div className="dash-sidebar__profile">
            <div className="dash-sidebar__avatar" aria-hidden="true">
              {studentName.charAt(0)}
            </div>
            <div className="dash-sidebar__profile-info">
              <span className="dash-sidebar__profile-name">{studentName}</span>
              <span className="dash-sidebar__profile-role">Demo Workspace</span>
            </div>
          </div>

          <nav className="dash-sidebar__nav">
            <ul className="dash-sidebar__list">
              {SIDEBAR_ITEMS.map((item) => {
                const IconComponent = item.icon
                const isActive = activeTab === item.id

                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={`dash-sidebar__link ${
                        isActive ? 'dash-sidebar__link--active' : ''
                      }`}
                      onClick={() => handleSelect(item.id)}
                      aria-current={isActive ? 'page' : undefined}
                    >
                      <IconComponent size={19} />
                      <span>{item.label}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </nav>
        </div>

        <div className="dash-sidebar__bottom">
          <button
            type="button"
            className="dash-sidebar__back-btn"
            onClick={onBackToHome}
          >
            <HomeReturnIcon size={18} />
            <span>Back to Home</span>
          </button>
        </div>
      </aside>
    </>
  )
}
