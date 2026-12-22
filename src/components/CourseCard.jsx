import { ArrowRightIcon, ClockSmallIcon } from './Icons'
import './CourseCard.css'

export default function CourseCard({ course, onViewCourse }) {
  const difficultyClass = `catalog-card__difficulty catalog-card__difficulty--${course.difficulty.toLowerCase()}`
  const thumbClass = `catalog-card__thumb catalog-card__thumb--${course.thumbnail.accent}`

  return (
    <article className="catalog-card">
      {/* Attractive academic placeholder thumbnail */}
      <div className={thumbClass} aria-hidden="true">
        <div className="catalog-card__thumb-top">
          <span className="catalog-card__thumb-code">
            {course.thumbnail.code}
          </span>
          {course.isDemo && (
            <span className="catalog-card__demo-badge">Demo Course</span>
          )}
        </div>
        <div className="catalog-card__thumb-bottom">
          <span className="catalog-card__thumb-label">
            {course.thumbnail.label}
          </span>
        </div>
      </div>

      <div className="catalog-card__body">
        <div className="catalog-card__tags">
          <span className="catalog-card__category">{course.category}</span>
          <span className={difficultyClass}>{course.difficulty}</span>
        </div>

        <h3 className="catalog-card__title">{course.title}</h3>
        <p className="catalog-card__description">{course.shortDescription}</p>

        <div className="catalog-card__instructor">
          <span className="catalog-card__instructor-name">
            {course.instructor.name}
          </span>
          <span className="catalog-card__instructor-role">
            {course.instructor.role}
          </span>
        </div>

        <div className="catalog-card__footer">
          <span className="catalog-card__duration">
            <ClockSmallIcon size={15} />
            {course.duration}
          </span>
          <button
            type="button"
            className="btn btn-primary catalog-card__btn"
            onClick={() => onViewCourse(course)}
          >
            View Course
            <ArrowRightIcon size={15} />
          </button>
        </div>
      </div>
    </article>
  )
}
