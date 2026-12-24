import { L, fill, useLang } from '../../lib/lang'
import Icon from '../Icons'
import { Category, ProgressBar, SampleInstructor } from './CourseProgress'
import './ContinueLearning.css'

const TEXT = {
  title: L('ဆက်လေ့လာရန်', 'Continue Learning', '이어서 공부하기'),
  body: L('တက်ရောက်နေသော သင်တန်းကို ဆက်လေ့လာပြီး တိုးတက်မှုကို ကြည့်ပါ။', 'Resume your active courses and track lesson completion.', '수강 중인 강좌를 이어서 듣고 진도를 확인하세요.'),
  lessons: L('သင်ခန်းစာ {done}/{total}', '{done}/{total} lessons', '{done}/{total}강'),
  progress: L('သင်တန်း တိုးတက်မှု', 'Course Progress', '강좌 진도'),
  last: L('နောက်ဆုံး လေ့လာချိန် - {date}', 'Last studied: {date}', '마지막 공부: {date}'),
}

export default function ContinueLearning({ courses, onContinueCourse }) {
  const { t, n } = useLang()
  return (
    <section className="dash-section" aria-labelledby="continue-learning-heading">
      <div className="dash-section__header">
        <div>
          <h2 id="continue-learning-heading" className="dash-section__title">
            {t(TEXT.title)}
          </h2>
          <p className="dash-section__subtitle">{t(TEXT.body)}</p>
        </div>
      </div>

      <div className="continue-grid">
        {courses.map((course) => (
          <article key={course.id} className="continue-card">
            <div className={`continue-card__thumb continue-card__thumb--${course.thumbnailTheme}`} aria-hidden="true">
              <span className="continue-card__code">{course.code}</span>
              <span className="continue-card__thumb-cat">
                <Category name={course.category} />
              </span>
            </div>

            <div className="continue-card__body">
              <div className="continue-card__top-meta">
                <span className={`pastel-tag pastel-tag--${course.thumbnailTheme}`}>
                  <Category name={course.category} />
                </span>
                <span className="continue-card__lessons-badge">
                  {fill(t(TEXT.lessons), { done: n(course.completedLessons), total: n(course.totalLessons) })}
                </span>
              </div>

              <h3 className="continue-card__title">{t(course.title)}</h3>
              <p className="continue-card__instructor">
                <SampleInstructor name={course.instructor} />
              </p>

              <div className="continue-card__progress-block">
                <div className="continue-card__progress-header">
                  <span className="continue-card__progress-label">{t(TEXT.progress)}</span>
                  <span className="continue-card__progress-pct">{n(course.progressPercent)}%</span>
                </div>
                <ProgressBar course={course} />
              </div>

              <div className="continue-card__footer">
                <span className="continue-card__accessed">{fill(t(TEXT.last), { date: t(course.lastAccessed) })}</span>
                <button type="button" className="btn btn-primary continue-card__btn" onClick={() => onContinueCourse(course)}>
                  {t(TEXT.title)}
                  <Icon name="arrow" size={15} />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
