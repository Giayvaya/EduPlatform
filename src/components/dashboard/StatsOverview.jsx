import {
  BookOpenIcon,
  CheckCircleIcon,
  ClockMetricIcon,
  TrophyIcon,
} from './DashboardIcons'
import './StatsOverview.css'

export default function StatsOverview({
  enrolledCount,
  completedLessonsCount,
  totalLessonsCount,
  weeklyHoursTotal,
  achievementsCount,
}) {
  const stats = [
    {
      id: 'enrolled',
      label: 'Enrolled Courses',
      value: enrolledCount,
      detail: 'Active this term',
      tone: 'powder',
      icon: BookOpenIcon,
    },
    {
      id: 'lessons',
      label: 'Completed Lessons',
      value: completedLessonsCount,
      detail: `of ${totalLessonsCount} demo lessons`,
      tone: 'sage',
      icon: CheckCircleIcon,
    },
    {
      id: 'hours',
      label: 'Study Hours',
      value: `${weeklyHoursTotal.toFixed(1)}h`,
      detail: 'Logged this week',
      tone: 'lavender',
      icon: ClockMetricIcon,
    },
    {
      id: 'achievements',
      label: 'Achievements',
      value: achievementsCount,
      detail: 'Milestones earned',
      tone: 'peach',
      icon: TrophyIcon,
    },
  ]

  return (
    <section className="stats-overview" aria-label="Learning overview">
      <div className="stats-overview__grid">
        {stats.map((stat) => {
          const IconComponent = stat.icon
          return (
            <article
              key={stat.id}
              className={`stat-card stat-card--${stat.tone}`}
            >
              <div className="stat-card__top">
                <span className="stat-card__label">{stat.label}</span>
                <span className="stat-card__icon">
                  <IconComponent size={19} />
                </span>
              </div>
              <div className="stat-card__value">{stat.value}</div>
              <p className="stat-card__detail">{stat.detail}</p>
            </article>
          )
        })}
      </div>
    </section>
  )
}
