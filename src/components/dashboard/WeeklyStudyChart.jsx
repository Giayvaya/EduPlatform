import './WeeklyStudyChart.css'

export default function WeeklyStudyChart({ data }) {
  const maxHours = Math.max(...data.map((item) => item.hours), 4)
  const totalHours = data.reduce((sum, item) => sum + item.hours, 0)
  const peakDay = data.reduce(
    (best, item) => (item.hours > best.hours ? item : best),
    data[0],
  )

  return (
    <section className="dash-card" aria-labelledby="weekly-study-heading">
      <div className="dash-card__header">
        <div>
          <h2 id="weekly-study-heading" className="dash-card__title">
            Weekly Study Activity
          </h2>
          <p className="dash-card__subtitle">
            Daily study hours logged across your active courses.
          </p>
        </div>

        <span className="weekly-chart__total-badge">
          {totalHours.toFixed(1)} hrs total
        </span>
      </div>

      <div
        className="weekly-chart"
        role="img"
        aria-label={`Weekly study hours totaling ${totalHours.toFixed(1)} hours, peaking on ${peakDay.day} with ${peakDay.hours} hours.`}
      >
        {data.map((item, index) => {
          const heightPercent = Math.round((item.hours / maxHours) * 100)
          const isPeak = item.day === peakDay.day
          const barTones = ['powder', 'lavender', 'sage', 'powder', 'lavender', 'peach', 'sage']
          const tone = isPeak ? 'navy' : barTones[index % barTones.length]

          return (
            <div key={item.day} className="weekly-chart__col">
              <span className="weekly-chart__value">{item.hours}h</span>
              <div className="weekly-chart__track">
                <div
                  className={`weekly-chart__bar weekly-chart__bar--${tone}`}
                  style={{ height: `${heightPercent}%` }}
                  title={`${item.day}: ${item.hours} hrs (${item.focus})`}
                />
              </div>
              <span className="weekly-chart__day">{item.day}</span>
            </div>
          )
        })}
      </div>

      <div className="weekly-chart__footer">
        <span>
          Peak study day: <strong>{peakDay.day}</strong> ({peakDay.hours} hrs —{' '}
          {peakDay.focus})
        </span>
        <span>Goal: 15.0 hrs / week</span>
      </div>
    </section>
  )
}
