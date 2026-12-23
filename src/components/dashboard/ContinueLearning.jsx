import { ArrowRightIcon } from '../Icons'
import './ContinueLearning.css'

export default function ContinueLearning({ courses, onContinueCourse }) {
  return (
    <section className="dash-section" aria-labelledby="continue-learning-heading">
      <div className="dash-section__header">
        <div>
          <h2 id="continue-learning-heading" className="dash-section__title">
            Continue Learning
          </h2>
          <p className="dash-section__subtitle">
            Resume your active courses and track lesson completion.
          </p>
        </div>
      </div>

      <div className="continue-grid">
        {courses.map((course) => (
          <article key={course.id} className="continue-card">
            <div
              className={`continue-card__thumb continue-card__thumb--${course.thumbnailTheme}`}
              aria-hidden="true"
            >
              <span className="continue-card__code">{course.code}</span>
              <span className="continue-card__thumb-cat">{course.category}</span>
            </div>

            <div className="continue-card__body">
              <div className="continue-card__top-meta">
                <span
                  className={`pastel-tag pastel-tag--${course.thumbnailTheme}`}
                >
                  {course.category}
                </span>
                <span className="continue-card__lessons-badge">
                  {course.completedLessons}/{course.totalLessons} lessons
                </span>
              </div>

              <h3 className="continue-card__title">{course.title}</h3>
              <p className="continue-card__instructor">{course.instructor}</p>

              <div className="continue-card__progress-block">
                <div className="continue-card__progress-header">
                  <span className="continue-card__progress-label">
                    Course Progress
                  </span>
                  <span className="continue-card__progress-pct">
                    {course.progressPercent}%
                  </span>
                </div>
                <div
                  className="pastel-progress"
                  role="progressbar"
                  aria-valuenow={course.progressPercent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${course.title} progress`}
                >
                  <div
                    className="pastel-progress__fill"
                    style={{ width: `${course.progressPercent}%` }}
                  />
                </div>
              </div>

              <div className="continue-card__footer">
                <span className="continue-card__accessed">
                  Last studied: {course.lastAccessed}
                </span>
                <button
                  type="button"
                  className="btn btn-primary continue-card__btn"
                  onClick={() => onContinueCourse(course)}
                >
                  Continue Learning
                  <ArrowRightIcon size={15} />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
