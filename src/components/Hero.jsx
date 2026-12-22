import { HERO_METRICS, POPULAR_SEARCHES } from '../data/homepageData'
import { ArrowRightIcon, SearchIcon } from './Icons'
import './Hero.css'

export default function Hero({ searchQuery, onSearchChange, onSearchSubmit }) {
  const handleSubmit = (event) => {
    event.preventDefault()
    onSearchSubmit()
  }

  const handleQuickTopic = (topic) => {
    onSearchChange(topic)
    onSearchSubmit()
  }

  return (
    <section id="top" className="hero">
      <div className="container hero__grid">
        {/* Left column: Headline, copy, and search bar */}
        <div className="hero__content">
          <span className="section-eyebrow">Academic Online Learning</span>
          <h1 className="hero__title">
            Advancing knowledge for curious students and dedicated teachers.
          </h1>
          <p className="hero__subtitle">
            Explore structured, faculty-led courses across computer science,
            mathematics, humanities, and more—designed for meaningful academic
            progress at every stage.
          </p>

          <form
            className="hero__search"
            onSubmit={handleSubmit}
            role="search"
            aria-label="Search courses"
          >
            <div className="hero__search-input-wrap">
              <span className="hero__search-icon">
                <SearchIcon size={18} />
              </span>
              <input
                type="search"
                className="hero__search-input"
                placeholder="Search courses, subjects, or instructors..."
                value={searchQuery}
                onChange={(event) => onSearchChange(event.target.value)}
                aria-label="Search courses, subjects, or instructors"
              />
            </div>
            <button type="submit" className="btn btn-primary hero__search-btn">
              Search Courses
            </button>
          </form>

          <div className="hero__topics">
            <span className="hero__topics-label">Popular:</span>
            <div className="hero__topic-list">
              {POPULAR_SEARCHES.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  className="hero__topic-chip"
                  onClick={() => handleQuickTopic(topic)}
                >
                  {topic}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right column: Clean academic overview panel */}
        <aside className="hero__panel" aria-label="EduPlatform highlights">
          <div className="hero__panel-header">
            <span className="hero__panel-tag">Spring &amp; Fall Enrollment</span>
            <h2 className="hero__panel-title">
              A focused learning environment built on academic standards
            </h2>
            <p className="hero__panel-desc">
              Join structured cohorts or publish your own university-grade
              course with integrated syllabus and assessment tools.
            </p>
          </div>

          <dl className="hero__metrics">
            {HERO_METRICS.map((metric) => (
              <div key={metric.label} className="hero__metric-item">
                <dt className="hero__metric-label">{metric.label}</dt>
                <dd className="hero__metric-value">{metric.value}</dd>
              </div>
            ))}
          </dl>

          <div className="hero__panel-footer">
            <a href="#courses" className="hero__panel-link">
              Browse featured syllabus catalog
              <ArrowRightIcon size={16} />
            </a>
          </div>
        </aside>
      </div>
    </section>
  )
}
