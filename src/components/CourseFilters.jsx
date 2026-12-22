import { COURSE_CATEGORIES, DIFFICULTY_LEVELS } from '../data/coursesData'
import { SearchIcon } from './Icons'
import './CourseFilters.css'

export default function CourseFilters({
  searchQuery,
  selectedCategory,
  selectedDifficulty,
  onSearchChange,
  onCategoryChange,
  onDifficultyChange,
  onClearFilters,
  hasActiveFilters,
}) {
  return (
    <div className="catalog-filters" aria-label="Course search and filters">
      {/* Search row */}
      <div className="catalog-filters__search-row">
        <div className="catalog-filters__search-wrap">
          <span className="catalog-filters__search-icon">
            <SearchIcon size={18} />
          </span>
          <input
            type="search"
            className="catalog-filters__search-input"
            placeholder="Search courses by title..."
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            aria-label="Search courses by title"
          />
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            className="btn btn-secondary catalog-filters__clear-btn"
            onClick={onClearFilters}
          >
            Clear Filters
          </button>
        )}
      </div>

      {/* Category & Difficulty filter groups */}
      <div className="catalog-filters__groups">
        <div className="catalog-filters__group">
          <span className="catalog-filters__label">Category</span>
          <div className="catalog-filters__pills" role="group" aria-label="Filter by category">
            <button
              type="button"
              className={`filter-pill ${
                selectedCategory === '' ? 'filter-pill--active' : ''
              }`}
              onClick={() => onCategoryChange('')}
              aria-pressed={selectedCategory === ''}
            >
              All Categories
            </button>
            {COURSE_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                className={`filter-pill ${
                  selectedCategory === category ? 'filter-pill--active' : ''
                }`}
                onClick={() => onCategoryChange(category)}
                aria-pressed={selectedCategory === category}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <div className="catalog-filters__group">
          <span className="catalog-filters__label">Difficulty</span>
          <div className="catalog-filters__pills" role="group" aria-label="Filter by difficulty">
            <button
              type="button"
              className={`filter-pill ${
                selectedDifficulty === '' ? 'filter-pill--active' : ''
              }`}
              onClick={() => onDifficultyChange('')}
              aria-pressed={selectedDifficulty === ''}
            >
              All Levels
            </button>
            {DIFFICULTY_LEVELS.map((level) => (
              <button
                key={level}
                type="button"
                className={`filter-pill ${
                  selectedDifficulty === level ? 'filter-pill--active' : ''
                }`}
                onClick={() => onDifficultyChange(level)}
                aria-pressed={selectedDifficulty === level}
              >
                {level}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
