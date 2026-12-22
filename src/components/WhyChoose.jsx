import { WHY_CHOOSE_FEATURES } from '../data/homepageData'
import { ArrowRightIcon, IconByName } from './Icons'
import './WhyChoose.css'

export default function WhyChoose() {
  return (
    <section id="why-choose" className="why-choose">
      <div className="container">
        <div className="section-header section-header--centered">
          <span className="section-eyebrow">Why Choose EduPlatform</span>
          <h2 className="section-title">
            Designed for clarity, depth, and measurable academic growth
          </h2>
          <p className="section-subtitle">
            Whether you are mastering a new discipline or teaching a cohort of
            students, EduPlatform provides a calm, dependable learning
            workspace.
          </p>
        </div>

        <div className="why-choose__grid">
          {WHY_CHOOSE_FEATURES.map((feature) => (
            <div key={feature.id} className="why-card">
              <div className="why-card__icon">
                <IconByName name={feature.icon} size={22} />
              </div>
              <h3 className="why-card__title">{feature.title}</h3>
              <p className="why-card__description">{feature.description}</p>
            </div>
          ))}
        </div>

        {/* Academic Callout Banner for Students & Teachers */}
        <div className="why-choose__banner">
          <div className="why-choose__banner-text">
            <h3 className="why-choose__banner-title">
              Ready to begin learning or teaching on EduPlatform?
            </h3>
            <p className="why-choose__banner-desc">
              Create a free student account to enroll in courses, or apply as an
              educator to publish your curriculum.
            </p>
          </div>
          <div className="why-choose__banner-actions">
            <a href="#courses" className="btn btn-primary">
              Start Learning
              <ArrowRightIcon size={16} />
            </a>
            <a href="#footer" className="btn btn-secondary">
              Become an Instructor
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
