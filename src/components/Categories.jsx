import { LEARNING_CATEGORIES } from '../data/homepageData'
import { ArrowRightIcon, IconByName } from './Icons'
import './Categories.css'

export default function Categories({ selectedCategory, onSelectCategory }) {
  return (
    <section id="categories" className="categories">
      <div className="container">
        <div className="section-header section-header--centered">
          <span className="section-eyebrow">Academic Disciplines</span>
          <h2 className="section-title">Popular Learning Categories</h2>
          <p className="section-subtitle">
            Browse curated academic fields. Select any discipline below to
            filter the featured course catalog.
          </p>
        </div>

        <div className="categories__grid">
          {LEARNING_CATEGORIES.map((category) => {
            const isSelected = selectedCategory === category.name

            return (
              <button
                key={category.id}
                type="button"
                className={`category-card ${
                  isSelected ? 'category-card--active' : ''
                }`}
                onClick={() => onSelectCategory(category.name)}
                aria-pressed={isSelected}
              >
                <div className="category-card__icon">
                  <IconByName name={category.icon} size={22} />
                </div>

                <div className="category-card__body">
                  <div className="category-card__heading">
                    <h3 className="category-card__title">{category.name}</h3>
                    <span className="category-card__count">
                      {category.courses} courses
                    </span>
                  </div>
                  <p className="category-card__description">
                    {category.description}
                  </p>
                </div>

                <span className="category-card__action">
                  {isSelected ? 'Viewing courses' : 'Filter courses'}
                  <ArrowRightIcon size={15} />
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
