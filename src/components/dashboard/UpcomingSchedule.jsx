import { CalendarIcon, CheckCircleIcon, ClockMetricIcon } from './DashboardIcons'
import './UpcomingSchedule.css'

export default function UpcomingSchedule({
  sessions,
  completedSessionIds,
  onToggleSession,
}) {
  const completedCount = sessions.filter((session) =>
    completedSessionIds.includes(session.id),
  ).length

  return (
    <section className="dash-card" aria-labelledby="upcoming-schedule-heading">
      <div className="dash-card__header">
        <div>
          <h2 id="upcoming-schedule-heading" className="dash-card__title">
            Upcoming Schedule
          </h2>
          <p className="dash-card__subtitle">
            Mark study sessions completed as you finish them.
          </p>
        </div>

        <span className="schedule__summary-badge">
          {completedCount}/{sessions.length} done
        </span>
      </div>

      <ul className="schedule-list">
        {sessions.map((session, index) => {
          const isCompleted = completedSessionIds.includes(session.id)
          const upcomingTone = index % 2 === 0 ? 'powder' : 'lavender'

          return (
            <li
              key={session.id}
              className={`schedule-item ${
                isCompleted
                  ? 'schedule-item--completed'
                  : `schedule-item--${upcomingTone}`
              }`}
            >
              <div className="schedule-item__info">
                <div className="schedule-item__tags">
                  <span className="schedule-item__category">
                    {session.category}
                  </span>
                  <span className="schedule-item__status">
                    {isCompleted ? 'Completed' : 'Upcoming'}
                  </span>
                </div>

                <h3 className="schedule-item__subject">{session.subject}</h3>

                <div className="schedule-item__meta">
                  <span>
                    <CalendarIcon size={14} />
                    {session.date}
                  </span>
                  <span>
                    <ClockMetricIcon size={14} />
                    {session.time}
                  </span>
                </div>
              </div>

              <button
                type="button"
                className={`btn schedule-item__btn ${
                  isCompleted ? 'dash-btn-sage' : 'btn-primary'
                }`}
                onClick={() => onToggleSession(session.id)}
                aria-pressed={isCompleted}
              >
                <CheckCircleIcon size={15} />
                {isCompleted ? 'Completed' : 'Mark Completed'}
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
