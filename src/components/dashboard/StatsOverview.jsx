import { L, fill, useLang } from '../../lib/lang'
import { BookOpenIcon, CheckCircleIcon, ClockMetricIcon, TrophyIcon } from './DashboardIcons'
import './StatsOverview.css'

const TEXT = {
  label: L('လေ့လာမှု အနှစ်ချုပ်', 'Learning overview', '학습 현황'),
  enrolled: L('တက်ရောက်နေသော သင်တန်း', 'Enrolled Courses', '수강 중인 강좌'),
  enrolledNote: L('ယခုကာလ', 'Active this term', '이번 학기'),
  lessons: L('ပြီးသော သင်ခန်းစာ', 'Completed Lessons', '마친 강의'),
  lessonsNote: L('နမူနာ သင်ခန်းစာ {total} ခုအနက်', 'of {total} demo lessons', '예시 강의 {total}개 중'),
  hours: L('လေ့လာချိန်', 'Study Hours', '공부 시간'),
  hoursNote: L('ဤအပတ် နာရီပေါင်း', 'Hours logged this week', '이번 주 합계 (시간)'),
  achievements: L('အောင်မြင်မှု', 'Achievements', '달성'),
  achievementsNote: L('ရရှိပြီး မှတ်တိုင်', 'Milestones earned', '달성한 목표'),
}

export default function StatsOverview({ enrolledCount, completedLessonsCount, totalLessonsCount, weeklyHoursTotal, achievementsCount }) {
  const { t, n } = useLang()
  const stats = [
    { id: 'enrolled', label: TEXT.enrolled, value: enrolledCount, detail: t(TEXT.enrolledNote), tone: 'powder', icon: BookOpenIcon },
    { id: 'lessons', label: TEXT.lessons, value: completedLessonsCount, detail: fill(t(TEXT.lessonsNote), { total: n(totalLessonsCount) }), tone: 'sage', icon: CheckCircleIcon },
    { id: 'hours', label: TEXT.hours, value: weeklyHoursTotal.toFixed(1), detail: t(TEXT.hoursNote), tone: 'lavender', icon: ClockMetricIcon },
    { id: 'achievements', label: TEXT.achievements, value: achievementsCount, detail: t(TEXT.achievementsNote), tone: 'peach', icon: TrophyIcon },
  ]

  return (
    <section className="stats-overview" aria-label={t(TEXT.label)}>
      <div className="stats-overview__grid">
        {stats.map(({ id, label, value, detail, tone, icon: StatIcon }) => (
          <article key={id} className={`stat-card stat-card--${tone}`}>
            <div className="stat-card__top">
              <span className="stat-card__label">{t(label)}</span>
              <span className="stat-card__icon">
                <StatIcon size={19} />
              </span>
            </div>
            <div className="stat-card__value">{n(value)}</div>
            <p className="stat-card__detail">{detail}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
