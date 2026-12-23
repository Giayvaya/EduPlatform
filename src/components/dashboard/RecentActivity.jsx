import { CheckCircleIcon, QuizIcon, TrophyIcon } from './DashboardIcons'
import './RecentActivity.css'

function ActivityIcon({ type }) {
  if (type === 'quiz') return <QuizIcon size={17} />
  if (type === 'achievement') return <TrophyIcon size={17} />
  return <CheckCircleIcon size={17} />
}

export default function RecentActivity({ activities }) {
  return (
    <section className="dash-card" aria-labelledby="recent-activity-heading">
      <div className="dash-card__header">
        <div>
          <h2 id="recent-activity-heading" className="dash-card__title">
            Recent Activity
          </h2>
          <p className="dash-card__subtitle">
            Completed lessons, quiz scores, and recent milestones.
          </p>
        </div>
      </div>

      <ul className="activity-list">
        {activities.map((item) => (
          <li key={item.id} className="activity-item">
            <span
              className={`activity-item__icon activity-item__icon--${item.type}`}
            >
              <ActivityIcon type={item.type} />
            </span>

            <div className="activity-item__body">
              <p className="activity-item__title">{item.title}</p>
              <div className="activity-item__meta">
                <span
                  className={`activity-item__badge activity-item__badge--${item.type}`}
                >
                  {item.badge}
                </span>
                <span className="activity-item__course">{item.course}</span>
                <span className="activity-item__date">{item.date}</span>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
