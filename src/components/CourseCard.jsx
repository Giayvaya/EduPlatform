import { CATEGORY_NAMES } from '../data/dashboardData'
import { DIFFICULTY_NAMES } from '../data/coursesData'
import { L, useLang } from '../lib/lang'
import { ArrowRightIcon, ClockSmallIcon } from './Icons'
import './CourseCard.css'

const TEXT = {
  demo: L('နမူနာ သင်တန်း', 'Demo Course', '예시 강좌'),
  view: L('သင်တန်း ကြည့်ရန်', 'View Course', '강좌 보기'),
}

export default function CourseCard({ course, onViewCourse }) {
  const { t } = useLang()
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
            <span className="catalog-card__demo-badge">{t(TEXT.demo)}</span>
          )}
        </div>
        <div className="catalog-card__thumb-bottom">
          <span className="catalog-card__thumb-label">
            {t(course.thumbnail.label)}
          </span>
        </div>
      </div>

      <div className="catalog-card__body">
        <div className="catalog-card__tags">
          <span className="catalog-card__category">
            {t(CATEGORY_NAMES[course.category] ?? course.category)}
          </span>
          <span className={difficultyClass}>
            {t(DIFFICULTY_NAMES[course.difficulty])}
          </span>
        </div>

        <h3 className="catalog-card__title">{t(course.title)}</h3>
        <p className="catalog-card__description">{t(course.shortDescription)}</p>

        <div className="catalog-card__instructor">
          <span className="catalog-card__instructor-name">
            {course.instructor.name}
          </span>
          <span className="catalog-card__instructor-role">
            {t(course.instructor.role)}
          </span>
        </div>

        <div className="catalog-card__footer">
          <span className="catalog-card__duration">
            <ClockSmallIcon size={15} />
            {t(course.duration)}
          </span>
          <button
            type="button"
            className="btn btn-primary catalog-card__btn"
            onClick={() => onViewCourse(course)}
          >
            {t(TEXT.view)}
            <ArrowRightIcon size={15} />
          </button>
        </div>
      </div>
    </article>
  )
}
