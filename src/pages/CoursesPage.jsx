import { useMemo, useState } from 'react'
import CourseCard from '../components/CourseCard'
import CourseFilters from '../components/CourseFilters'
import CoursePreviewModal from '../components/CoursePreviewModal'
import { InfoIcon } from '../components/Icons'
import { DEMO_COURSES } from '../data/coursesData'
import './CoursesPage.css'

export default function CoursesPage({ onOpenClassroom }) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedDifficulty, setSelectedDifficulty] = useState('')
  const [previewCourse, setPreviewCourse] = useState(null)

  const totalCourses = DEMO_COURSES.length

  const hasActiveFilters = Boolean(
    searchQuery.trim() || selectedCategory || selectedDifficulty,
  )

  const filteredCourses = useMemo(() => {
    const normalizedSearch = searchQuery.trim().toLowerCase()

    return DEMO_COURSES.filter((course) => {
      const matchesTitle =
        !normalizedSearch ||
        course.title.toLowerCase().includes(normalizedSearch)

      const matchesCategory =
        !selectedCategory || course.category === selectedCategory

      const matchesDifficulty =
        !selectedDifficulty || course.difficulty === selectedDifficulty

      return matchesTitle && matchesCategory && matchesDifficulty
    })
  }, [searchQuery, selectedCategory, selectedDifficulty])

  const handleClearFilters = () => {
    setSearchQuery('')
    setSelectedCategory('')
    setSelectedDifficulty('')
  }

  return (
    <div className="courses-page">
      {/* Page Header */}
      <section className="courses-page__hero">
        <div className="container courses-page__hero-inner">
          <div className="courses-page__hero-text">
            <span className="section-eyebrow">Course Catalog</span>
            <h1 className="courses-page__title">Explore Our Courses</h1>
            <p className="courses-page__intro">
              Browse structured academic preparation courses across Korean,
              IELTS, and GED/IGCSE. Filter by subject, difficulty level, or
              search directly by title.
            </p>
          </div>

          <div className="courses-page__count-card" aria-label="Total courses">
            <span className="courses-page__count-number">{totalCourses}</span>
            <span className="courses-page__count-label">
              Demo Courses Available
            </span>
          </div>
        </div>
      </section>

      {/* Catalog Workspace */}
      <section className="courses-page__catalog">
        <div className="container">
          {/* Clear Demo Content Notice */}
          <div className="courses-page__demo-banner" role="note">
            <InfoIcon size={18} />
            <p>
              <strong>Demo Catalog:</strong> All courses, instructor names, and
              syllabi shown below are sample demo placeholders prepared for
              future database integration. Live video lectures, downloadable
              PDFs, quizzes, and enrollment will be added in upcoming updates.
            </p>
          </div>

          <CourseFilters
            searchQuery={searchQuery}
            selectedCategory={selectedCategory}
            selectedDifficulty={selectedDifficulty}
            onSearchChange={setSearchQuery}
            onCategoryChange={setSelectedCategory}
            onDifficultyChange={setSelectedDifficulty}
            onClearFilters={handleClearFilters}
            hasActiveFilters={hasActiveFilters}
          />

          <div className="courses-page__results-bar" role="status">
            <p className="courses-page__results-text">
              Showing <strong>{filteredCourses.length}</strong> of{' '}
              <strong>{totalCourses}</strong> demo courses
              {selectedCategory ? ` in ${selectedCategory}` : ''}
              {selectedDifficulty ? ` • ${selectedDifficulty}` : ''}
              {searchQuery.trim() ? ` • matching "${searchQuery.trim()}"` : ''}
            </p>
          </div>

          {filteredCourses.length > 0 ? (
            <div className="courses-page__grid">
              {filteredCourses.map((course) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  onViewCourse={setPreviewCourse}
                />
              ))}
            </div>
          ) : (
            <div className="courses-page__empty">
              <h2>No courses match your filters</h2>
              <p>
                Try adjusting your search term or clearing the active category
                and difficulty filters to view all demo courses.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleClearFilters}
              >
                Clear All Filters
              </button>
            </div>
          )}
        </div>
      </section>

      <CoursePreviewModal
        course={previewCourse}
        onClose={() => setPreviewCourse(null)}
        onOpenClassroom={onOpenClassroom}
      />
    </div>
  )
}
