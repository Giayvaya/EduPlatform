import { L, useLang } from '../../lib/lang'
import { CheckCircleIcon, QuizIcon, TrophyIcon } from './DashboardIcons'
import './RecentActivity.css'

const TEXT = {
  title: L('မကြာသေးမီက လေ့လာမှု', 'Recent Activity', '최근 활동'),
  body: L('ပြီးသော သင်ခန်းစာ၊ ဉာဏ်စမ်းရမှတ်နှင့် မှတ်တိုင်များ။', 'Completed lessons, quiz scores, and recent milestones.', '마친 강의, 퀴즈 점수, 최근 달성한 목표입니다.'),
}

const KINDS = {
  lesson: { icon: CheckCircleIcon, badge: L('သင်ခန်းစာ ပြီးသည်', 'Lesson Completed', '강의 완료') },
  quiz: { icon: QuizIcon, badge: L('ဉာဏ်စမ်းရမှတ်', 'Quiz Result', '퀴즈 결과') },
  achievement: { icon: TrophyIcon, badge: L('အောင်မြင်မှု', 'Achievement', '달성') },
}

export default function RecentActivity({ activities }) {
  const { t, n } = useLang()
  return (
    <section className="dash-card" aria-labelledby="recent-activity-heading">
      <div className="dash-card__header">
        <div>
          <h2 id="recent-activity-heading" className="dash-card__title">
            {t(TEXT.title)}
          </h2>
          <p className="dash-card__subtitle">{t(TEXT.body)}</p>
        </div>
      </div>

      <ul className="activity-list">
        {activities.map((item) => {
          const { icon: KindIcon, badge } = KINDS[item.type]
          return (
            <li key={item.id} className="activity-item">
              <span className={`activity-item__icon activity-item__icon--${item.type}`}>
                <KindIcon size={17} />
              </span>
              <div className="activity-item__body">
                <p className="activity-item__title">{t(item.title)}</p>
                <div className="activity-item__meta">
                  <span className={`activity-item__badge activity-item__badge--${item.type}`}>
                    {t(badge)}
                    {item.score ? ` ${n(item.score)}%` : ''}
                  </span>
                  <span className="activity-item__course">{item.course}</span>
                  <span className="activity-item__date">{t(item.date)}</span>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
