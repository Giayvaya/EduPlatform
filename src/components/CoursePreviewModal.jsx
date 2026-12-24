import { useEffect } from 'react'
import { ClockSmallIcon, CloseIcon, InfoIcon } from './Icons'
import './CoursePreviewModal.css'

export default function CoursePreviewModal({
  course,
  onClose,
  onOpenClassroom,
}) {
  useEffect(() => {
    if (!course) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [course, onClose])

  if (!course) return null

  return (
    <div
      className="course-modal__backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="course-modal-title"
      onClick={onClose}
    >
      <div
        className="course-modal__panel"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="course-modal__header">
          <div className="course-modal__badges">
            <span className="course-modal__badge">{course.category}</span>
            <span className="course-modal__badge course-modal__badge--outline">
              {course.difficulty}
            </span>
            <span className="course-modal__badge course-modal__badge--demo">
              Demo Preview
            </span>
          </div>

          <button
            type="button"
            className="course-modal__close"
            onClick={onClose}
            aria-label="Close course preview"
          >
            <CloseIcon size={20} />
          </button>
        </div>

        <h2 id="course-modal-title" className="course-modal__title">
          {course.title}
        </h2>

        <div className="course-modal__meta">
          <span>
            <strong>Instructor:</strong> {course.instructor.name}
          </span>
          <span className="course-modal__duration">
            <ClockSmallIcon size={15} />
            {course.duration}
          </span>
        </div>

        <div className="course-modal__notice" role="note">
          <InfoIcon size={18} />
          <p>
            <strong>Demo Content Notice:</strong> This is a sample course
            placeholder for catalog preview. Real instructor profiles, video
            lectures, downloadable PDFs, quizzes, and student enrollment will be
            connected in upcoming phases.
          </p>
        </div>

        <div className="course-modal__section">
          <h3>Course Overview</h3>
          <p>{course.fullDescription}</p>
        </div>

        <div className="course-modal__section">
          <h3>Planned Syllabus Structure</h3>
          <ul className="course-modal__syllabus">
            {course.sections.map((section) => (
              <li key={section.id} className="course-modal__syllabus-item">
                <span>{section.title}</span>
                <span className="course-modal__syllabus-tag">
                  Lessons &amp; PDFs coming soon
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="course-modal__footer">
          <span className="course-modal__status">
            Demo course preview — open in the classroom to test lessons.
          </span>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
            >
              Close
            </button>
            {onOpenClassroom && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  onClose()
                  onOpenClassroom(course.id)
                }}
              >
                Open in Classroom
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
