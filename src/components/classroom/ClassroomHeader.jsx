import { ChevronLeftIcon } from './ClassroomIcons'
import './ClassroomHeader.css'

export default function ClassroomHeader({
  course,
  completedCount,
  totalLessons,
  progressPercent,
  onBackToMyCourses,
}) {
  return (
    <header className="classroom-header">
      <div className="classroom-header__inner">
        <div className="classroom-header__left">
          <button
            type="button"
            className="classroom-header__back-btn"
            onClick={onBackToMyCourses}
          >
            <ChevronLeftIcon size={16} />
            <span>Back to My Courses</span>
          </button>

          <div className="classroom-header__meta">
            <span className="classroom-header__category">{course.category}</span>
            <span className="classroom-header__code">{course.code}</span>
            <span className="classroom-header__demo">Demo Classroom</span>
          </div>

          <h1 className="classroom-header__title">{course.title}</h1>
          <p className="classroom-header__instructor">
            Instructor: <strong>{course.instructorName}</strong>
          </p>
        </div>

        <div className="classroom-header__progress-card">
          <div className="classroom-header__progress-top">
            <span className="classroom-header__progress-label">
              Overall Progress
            </span>
            <span className="classroom-header__progress-pct">
              {progressPercent}%
            </span>
          </div>

          <div
            className="classroom-progress-bar"
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Overall course progress"
          >
            <div
              className="classroom-progress-bar__fill"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <p className="classroom-header__progress-count">
            {completedCount} of {totalLessons} lessons completed
          </p>
        </div>
      </div>
    </header>
  )
}
