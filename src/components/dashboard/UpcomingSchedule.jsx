import { L, fill, useLang } from '../../lib/lang'
import { Category } from './CourseProgress'
import { CalendarIcon, CheckCircleIcon, ClockMetricIcon } from './DashboardIcons'
import './UpcomingSchedule.css'

const TEXT = {
  title: L('လာမည့် အချိန်ဇယား', 'Upcoming Schedule', '다가오는 일정'),
  body: L('လေ့လာပြီးသည်နှင့် ပြီးကြောင်း မှတ်သားပါ။', 'Mark study sessions completed as you finish them.', '공부를 마치면 완료로 표시하세요.'),
  count: L('{total} ခုအနက် {done} ခု ပြီးသည်', '{done}/{total} done', '{done}/{total} 완료'),
  completed: L('ပြီးပါပြီ', 'Completed', '완료'),
  upcoming: L('လာမည်', 'Upcoming', '예정'),
  mark: L('ပြီးကြောင်း မှတ်ရန်', 'Mark Completed', '완료로 표시'),
}

export default function UpcomingSchedule({ sessions, completedSessionIds, onToggleSession, heading: Heading = 'h2' }) {
  const { t, n } = useLang()
  const done = sessions.filter((session) => completedSessionIds.includes(session.id)).length

  return (
    <section className="dash-card" aria-labelledby="upcoming-schedule-heading">
      <div className="dash-card__header">
        <div>
          <Heading id="upcoming-schedule-heading" className="dash-card__title">
            {t(TEXT.title)}
          </Heading>
          <p className="dash-card__subtitle">{t(TEXT.body)}</p>
        </div>
        <span className="schedule__summary-badge">{fill(t(TEXT.count), { done: n(done), total: n(sessions.length) })}</span>
      </div>

      <ul className="schedule-list">
        {sessions.map((session, index) => {
          const isCompleted = completedSessionIds.includes(session.id)
          const tone = isCompleted ? 'completed' : index % 2 === 0 ? 'powder' : 'lavender'
          return (
            <li key={session.id} className={`schedule-item schedule-item--${tone}`}>
              <div className="schedule-item__info">
                <div className="schedule-item__tags">
                  <span className="schedule-item__category">
                    <Category name={session.category} />
                  </span>
                  <span className="schedule-item__status">{t(isCompleted ? TEXT.completed : TEXT.upcoming)}</span>
                </div>
                <h3 className="schedule-item__subject">{t(session.subject)}</h3>
                <div className="schedule-item__meta">
                  <span>
                    <CalendarIcon size={14} />
                    {t(session.date)}
                  </span>
                  <span>
                    <ClockMetricIcon size={14} />
                    {n(session.time)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                className={`btn schedule-item__btn ${isCompleted ? 'dash-btn-sage' : 'btn-primary'}`}
                onClick={() => onToggleSession(session.id)}
                aria-pressed={isCompleted}
              >
                <CheckCircleIcon size={15} />
                {t(isCompleted ? TEXT.completed : TEXT.mark)}
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
