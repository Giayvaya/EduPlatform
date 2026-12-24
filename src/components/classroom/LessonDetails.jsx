import { CheckCircleIcon, ClockMetricIcon } from '../dashboard/DashboardIcons'
import { ChevronLeftIcon, ChevronRightIcon } from './ClassroomIcons'
import './LessonDetails.css'

export default function LessonDetails({
  course,
  lesson,
  isCompleted,
  hasPrevious,
  hasNext,
  onPrevious,
  onNext,
  onToggleComplete,
}) {
  return (
    <section className="lesson-details-card" aria-labelledby="lesson-info-title">
      {/* Lesson Navigation & Completion Bar */}
      <div className="lesson-nav-bar">
        <div className="lesson-nav-bar__arrows">
          <button
            type="button"
            className="btn lesson-nav-bar__btn"
            onClick={onPrevious}
            disabled={!hasPrevious}
          >
            <ChevronLeftIcon size={16} />
            <span>Previous Lesson</span>
          </button>

          <button
            type="button"
            className="btn lesson-nav-bar__btn"
            onClick={onNext}
            disabled={!hasNext}
          >
            <span>Next Lesson</span>
            <ChevronRightIcon size={16} />
          </button>
        </div>

        <button
          type="button"
          className={`btn lesson-nav-bar__complete-btn ${
            isCompleted ? 'lesson-nav-bar__complete-btn--done' : 'btn-primary'
          }`}
          onClick={onToggleComplete}
          aria-pressed={isCompleted}
        >
          <CheckCircleIcon size={16} />
          <span>{isCompleted ? 'Completed' : 'Mark as Completed'}</span>
        </button>
      </div>

      {/* Lesson Metadata & Description */}
      <div className="lesson-details__body">
        <div className="lesson-details__meta-row">
          <span className="lesson-details__duration">
            <ClockMetricIcon size={15} />
            Duration: {lesson.duration}
          </span>
          <span
            className={`lesson-details__status-pill ${
              isCompleted ? 'lesson-details__status-pill--done' : ''
            }`}
          >
            {isCompleted ? 'Lesson Completed' : 'In Progress'}
          </span>
        </div>

        <h2 id="lesson-info-title" className="lesson-details__title">
          {lesson.title}
        </h2>
        <p className="lesson-details__description">{lesson.description}</p>

        {/* Learning Objectives */}
        {lesson.objectives && lesson.objectives.length > 0 && (
          <div className="lesson-details__objectives">
            <h3>Learning Objectives</h3>
            <ul>
              {lesson.objectives.map((objective, idx) => (
                <li key={idx}>
                  <span className="lesson-details__bullet" aria-hidden="true" />
                  <span>{objective}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Instructor Information */}
        <div className="lesson-details__instructor-box">
          <div className="lesson-details__instructor-avatar" aria-hidden="true">
            {course.instructorName.charAt(0)}
          </div>
          <div>
            <span className="lesson-details__instructor-label">Instructor</span>
            <p className="lesson-details__instructor-name">
              {course.instructorName}
            </p>
            <p className="lesson-details__instructor-bio">
              {course.instructorBio}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
