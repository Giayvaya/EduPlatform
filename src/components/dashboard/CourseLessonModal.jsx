import { useEffect } from 'react'
import { CloseIcon, InfoIcon } from '../Icons'
import { CheckCircleIcon, ClockMetricIcon } from './DashboardIcons'
import './CourseLessonModal.css'

export default function CourseLessonModal({
  course,
  completedLessonIds,
  onToggleLesson,
  onOpenClassroom,
  onClose,
}) {
  useEffect(() => {
    if (!course) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [course, onClose])

  if (!course) return null

  return (
    <div
      className="lesson-modal__backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lesson-modal-title"
      onClick={onClose}
    >
      <div
        className="lesson-modal__panel"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="lesson-modal__header">
          <div className="lesson-modal__tags">
            <span className={`pastel-tag pastel-tag--${course.thumbnailTheme}`}>
              {course.category}
            </span>
            <span className="lesson-modal__code">{course.code}</span>
          </div>
          <button
            type="button"
            className="lesson-modal__close"
            onClick={onClose}
            aria-label="Close course workspace"
          >
            <CloseIcon size={19} />
          </button>
        </div>

        <h2 id="lesson-modal-title" className="lesson-modal__title">
          {course.title}
        </h2>
        <p className="lesson-modal__instructor">{course.instructor}</p>

        <div className="lesson-modal__progress-card">
          <div className="lesson-modal__progress-row">
            <span>
              <strong>{course.completedLessons}</strong> of{' '}
              <strong>{course.totalLessons}</strong> demo lessons completed
            </span>
            <span className="lesson-modal__pct">{course.progressPercent}%</span>
          </div>
          <div className="pastel-progress">
            <div
              className="pastel-progress__fill"
              style={{ width: `${course.progressPercent}%` }}
            />
          </div>
        </div>

        <div className="lesson-modal__notice" role="note">
          <InfoIcon size={17} />
          <p>
            <strong>Demo Lesson Workspace:</strong> Toggle any lesson below to
            test live progress tracking (saved locally in your browser). Real
            video lectures, PDFs, and Supabase sync will connect here in a
            future update.
          </p>
        </div>

        <h3 className="lesson-modal__list-heading">Course Lessons</h3>
        <ul className="lesson-modal__list">
          {course.lessons.map((lesson) => {
            const isCompleted = completedLessonIds.includes(lesson.id)

            return (
              <li
                key={lesson.id}
                className={`lesson-modal__item ${
                  isCompleted ? 'lesson-modal__item--done' : ''
                }`}
              >
                <div className="lesson-modal__item-info">
                  <span className="lesson-modal__item-title">
                    {lesson.title}
                  </span>
                  <span className="lesson-modal__item-duration">
                    <ClockMetricIcon size={13} />
                    {lesson.duration}
                  </span>
                </div>

                <button
                  type="button"
                  className={`btn lesson-modal__toggle-btn ${
                    isCompleted ? 'dash-btn-sage' : 'btn-primary'
                  }`}
                  onClick={() => onToggleLesson(lesson.id)}
                  aria-pressed={isCompleted}
                >
                  <CheckCircleIcon size={15} />
                  {isCompleted ? 'Completed' : 'Mark Done'}
                </button>
              </li>
            )
          })}
        </ul>

        <div className="lesson-modal__footer" style={{ gap: '10px' }}>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
          {onOpenClassroom && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                onClose()
                onOpenClassroom(course)
              }}
            >
              Enter Online Classroom
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
