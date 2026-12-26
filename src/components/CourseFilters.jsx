import { CATEGORY_NAMES } from '../data/dashboardData'
import {
  COURSE_CATEGORIES,
  DIFFICULTY_LEVELS,
  DIFFICULTY_NAMES,
} from '../data/coursesData'
import { L, useLang } from '../lib/lang'
import { SearchIcon } from './Icons'
import './CourseFilters.css'

const TEXT = {
  label: L('သင်တန်း ရှာဖွေရေး', 'Course search and filters', '강좌 검색과 필터'),
  search: L('သင်တန်း၊ ဆရာနာမည်နဲ့ ရှာပါ', 'Search by course or teacher', '강좌나 선생님 이름으로 검색'),
  clear: L('ရွေးထားတာ ဖျက်ရန်', 'Clear Filters', '필터 지우기'),
  category: L('ဘာသာရပ်', 'Category', '분야'),
  allCategories: L('ဘာသာရပ်အားလုံး', 'All Categories', '전체 분야'),
  difficulty: L('အဆင့်', 'Difficulty', '난이도'),
  allLevels: L('အဆင့်အားလုံး', 'All Levels', '전체 난이도'),
}

/** One row of choices. An empty value means "all". */
function Pills({ label, allLabel, values, names, selected, onChange }) {
  const { t } = useLang()
  return (
    <div className="catalog-filters__group">
      <span className="catalog-filters__label">{t(label)}</span>
      <div className="catalog-filters__pills" role="group" aria-label={t(label)}>
        {['', ...values].map((value) => (
          <button
            key={value}
            type="button"
            className={`filter-pill ${selected === value ? 'filter-pill--active' : ''}`}
            onClick={() => onChange(value)}
            aria-pressed={selected === value}
          >
            {t(value ? (names[value] ?? value) : allLabel)}
          </button>
        ))}
      </div>
    </div>
  )
}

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
  const { t } = useLang()

  return (
    <div className="catalog-filters" role="group" aria-label={t(TEXT.label)}>
      {/* Search row */}
      <div className="catalog-filters__search-row">
        <div className="catalog-filters__search-wrap">
          <span className="catalog-filters__search-icon">
            <SearchIcon size={18} />
          </span>
          <input
            type="search"
            className="catalog-filters__search-input"
            placeholder={t(TEXT.search)}
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            aria-label={t(TEXT.search)}
          />
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            className="btn btn-secondary catalog-filters__clear-btn"
            onClick={onClearFilters}
          >
            {t(TEXT.clear)}
          </button>
        )}
      </div>

      {/* Category & Difficulty filter groups */}
      <div className="catalog-filters__groups">
        <Pills
          label={TEXT.category}
          allLabel={TEXT.allCategories}
          values={COURSE_CATEGORIES}
          names={CATEGORY_NAMES}
          selected={selectedCategory}
          onChange={onCategoryChange}
        />
        <Pills
          label={TEXT.difficulty}
          allLabel={TEXT.allLevels}
          values={DIFFICULTY_LEVELS}
          names={DIFFICULTY_NAMES}
          selected={selectedDifficulty}
          onChange={onDifficultyChange}
        />
      </div>
    </div>
  )
}
