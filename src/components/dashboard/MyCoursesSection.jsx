import { useMemo, useState } from 'react'
import { DASHBOARD_COURSE_CATEGORIES } from '../../data/dashboardData'
import './MyCoursesSection.css'

export default function MyCoursesSection({ courses, onOpenCourseDetails }) {
  const [selectedCategory, setSelectedCategory] = useState('All')

  const filteredCourses = useMemo(() => {
    if (selectedCategory === 'All') return courses
    return courses.filter((course) => course.category === selectedCategory)
  }, [courses, selectedCategory])

  return (
    <section className="dash-section" aria-labelledby="my-courses-heading">
      <div className="dash-section__header dash-section__header--wrap">
        <div>
          <h2 id="my-courses-heading" className="dash-section__title">
            My Courses
          </h2>
          <p className="dash-section__subtitle">
            Filter your enrolled courses by subject and inspect lesson progress.
          </p>
        </div>

        <div
          className="my-courses__filters"
          role="group"
          aria-label="Filter enrolled courses by category"
        >
          {['All', ...DASHBOARD_COURSE_CATEGORIES].map((category) => (
            <button
              key={category}
              type="button"
              className={`dash-filter-pill ${
                selectedCategory === category ? 'dash-filter-pill--active' : ''
              }`}
              onClick={() => setSelectedCategory(category)}
              aria-pressed={selectedCategory === category}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      <div className="my-courses__grid">
        {filteredCourses.map((course) => (
          <article key={course.id} className="my-course-card">
            <div className="my-course-card__top">
              <span
                className={`pastel-tag pastel-tag--${course.thumbnailTheme}`}
              >
                {course.category}
              </span>
              <span className="my-course-card__code">{course.code}</span>
            </div>

            <h3 className="my-course-card__title">{course.title}</h3>
            <p className="my-course-card__summary">{course.summary}</p>
            <p className="my-course-card__instructor">{course.instructor}</p>

            <div className="my-course-card__progress">
              <div className="my-course-card__progress-row">
                <span className="my-course-card__completed">
                  {course.completedLessons} of {course.totalLessons} lessons
                  completed
                </span>
                <span className="my-course-card__pct">
                  {course.progressPercent}%
                </span>
              </div>
              <div
                className="pastel-progress"
                role="progressbar"
                aria-valuenow={course.progressPercent}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className="pastel-progress__fill"
                  style={{ width: `${course.progressPercent}%` }}
                />
              </div>
            </div>

            <div className="my-course-card__actions">
              <button
                type="button"
                className="btn dash-btn-pastel"
                onClick={() => onOpenCourseDetails(course)}
              >
                Open Course Details
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
