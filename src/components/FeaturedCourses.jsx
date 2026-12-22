import { ArrowRightIcon, StarIcon } from './Icons'
import './FeaturedCourses.css'

export default function FeaturedCourses({
  courses,
  selectedCategory,
  searchQuery,
  onClearFilters,
}) {
  const hasActiveFilter = Boolean(selectedCategory || searchQuery.trim())

  return (
    <section id="courses" className="courses">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">Featured Curriculum</span>
            <h2 className="section-title">Featured Courses</h2>
            <p className="section-subtitle">
              Carefully structured courses led by experienced faculty, designed
              for deep comprehension and practical mastery.
            </p>
          </div>

          {hasActiveFilter ? (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClearFilters}
            >
              Reset Filters
            </button>
          ) : (
            <a href="#categories" className="btn btn-secondary">
              Explore All Subjects
              <ArrowRightIcon size={16} />
            </a>
          )}
        </div>

        {hasActiveFilter && (
          <div className="courses__filter-bar" role="status">
            <span>
              Showing <strong>{courses.length}</strong>{' '}
              {courses.length === 1 ? 'course' : 'courses'}
              {selectedCategory ? ` in ${selectedCategory}` : ''}
              {searchQuery.trim() ? ` matching "${searchQuery.trim()}"` : ''}
            </span>
          </div>
        )}

        {courses.length > 0 ? (
          <div className="courses__grid">
            {courses.map((course) => (
              <article key={course.id} className="course-card">
                <div className="course-card__top">
                  <span className="course-card__category">{course.category}</span>
                  <span className="course-card__code">{course.code}</span>
                </div>

                <h3 className="course-card__title">{course.title}</h3>
                <p className="course-card__summary">{course.summary}</p>

                <div className="course-card__instructor">
                  <span className="course-card__instructor-name">
                    {course.instructor}
                  </span>
                  <span className="course-card__institution">
                    {course.institution}
                  </span>
                </div>

                <div className="course-card__meta">
                  <span>{course.level}</span>
                  <span className="course-card__dot" aria-hidden="true">
                    &bull;
                  </span>
                  <span>{course.duration}</span>
                  <span className="course-card__rating">
                    <StarIcon size={14} />
                    {course.rating}
                  </span>
                </div>

                <div className="course-card__footer">
                  <span className="course-card__students">
                    {course.students} enrolled
                  </span>
                  <a href="#why-choose" className="course-card__cta">
                    View Syllabus
                    <ArrowRightIcon size={15} />
                  </a>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="courses__empty">
            <h3>No matching courses found</h3>
            <p>
              Try a different keyword or reset your filters to view all featured
              courses.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={onClearFilters}
            >
              Show All Featured Courses
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
