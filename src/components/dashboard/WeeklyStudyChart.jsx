import { WEEKLY_GOAL_HOURS } from '../../data/dashboardData'
import { L, fill, useLang } from '../../lib/lang'
import './WeeklyStudyChart.css'

const TEXT = {
  title: L('အပတ်စဉ် လေ့လာမှု', 'Weekly Study Activity', '주간 공부 시간'),
  body: L('သင်တန်းအားလုံးအတွက် နေ့စဉ် လေ့လာချိန် (နာရီ)။', 'Daily study hours logged across your active courses.', '모든 강좌를 합친 하루 공부 시간입니다.'),
  total: L('စုစုပေါင်း {hours} နာရီ', '{hours} hrs total', '총 {hours}시간'),
  peak: L('အများဆုံးနေ့ - {day} ({hours} နာရီ၊ {focus})', 'Peak study day: {day} ({hours} hrs, {focus})', '가장 많이 공부한 날: {day} ({hours}시간, {focus})'),
  goal: L('ရည်မှန်းချက် - တစ်ပတ် {hours} နာရီ', 'Goal: {hours} hrs / week', '목표: 주 {hours}시간'),
}

export default function WeeklyStudyChart({ data }) {
  const { t, n } = useLang()
  const maxHours = Math.max(...data.map((item) => item.hours), 4)
  const total = fill(t(TEXT.total), { hours: n(data.reduce((sum, item) => sum + item.hours, 0).toFixed(1)) })
  const peakDay = data.reduce((best, item) => (item.hours > best.hours ? item : best), data[0])
  const peak = fill(t(TEXT.peak), { day: t(peakDay.day), hours: n(peakDay.hours), focus: t(peakDay.focus) })

  return (
    <section className="dash-card" aria-labelledby="weekly-study-heading">
      <div className="dash-card__header">
        <div>
          <h2 id="weekly-study-heading" className="dash-card__title">
            {t(TEXT.title)}
          </h2>
          <p className="dash-card__subtitle">{t(TEXT.body)}</p>
        </div>
        <span className="weekly-chart__total-badge">{total}</span>
      </div>

      <div
        className="weekly-chart"
        role="img"
        aria-label={`${total}. ${data.map((item) => `${t(item.day)} ${n(item.hours)}`).join(', ')}`}
      >
        {data.map((item) => (
          <div key={item.id} className="weekly-chart__col">
            <span className="weekly-chart__value">{n(item.hours.toFixed(1))}</span>
            <div className="weekly-chart__track">
              <div
                className={`weekly-chart__bar weekly-chart__bar--${item === peakDay ? 'navy' : 'powder'}`}
                style={{ height: `${Math.round((item.hours / maxHours) * 100)}%` }}
                title={`${t(item.day)}: ${n(item.hours)} (${t(item.focus)})`}
              />
            </div>
            <span className="weekly-chart__day">{t(item.short)}</span>
          </div>
        ))}
      </div>

      <div className="weekly-chart__footer">
        <span>{peak}</span>
        <span>{fill(t(TEXT.goal), { hours: n(WEEKLY_GOAL_HOURS) })}</span>
      </div>
    </section>
  )
}
