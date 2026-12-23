import { CalendarIcon } from './DashboardIcons'
import './WelcomeBanner.css'

export default function WelcomeBanner({ studentName, onOpenCourses }) {
  const formattedDate = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date())

  return (
    <section className="welcome-banner" aria-label="Student welcome">
      <div className="welcome-banner__content">
        <div className="welcome-banner__meta">
          <span className="welcome-banner__date">
            <CalendarIcon size={15} />
            {formattedDate}
          </span>
          <span className="welcome-banner__demo-pill">Demo Student View</span>
        </div>

        <h1 className="welcome-banner__title">Welcome back, {studentName}!</h1>
        <p className="welcome-banner__subtitle">
          Steady daily focus builds lasting mastery. Pick up where you left off
          or review today&apos;s scheduled study sessions.
        </p>
      </div>

      <div className="welcome-banner__actions">
        <button
          type="button"
          className="btn btn-primary"
          onClick={onOpenCourses}
        >
          View My Courses
        </button>
      </div>
    </section>
  )
}
