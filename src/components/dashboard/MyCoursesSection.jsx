import { useState } from 'react'
import { DASHBOARD_COURSE_CATEGORIES } from '../../data/dashboardData'
import { L, fill, useLang } from '../../lib/lang'
import { Category, ProgressBar, SampleInstructor } from './CourseProgress'
import './MyCoursesSection.css'

const TEXT = {
  title: L('ကျွန်ုပ်၏ သင်တန်းများ', 'My Courses', '내 강좌'),
  body: L('ဘာသာရပ်အလိုက် ရွေးပြီး သင်ခန်းစာ တိုးတက်မှုကို ကြည့်ပါ။', 'Filter your enrolled courses by subject and inspect lesson progress.', '과목별로 골라 강의 진도를 확인하세요.'),
  filter: L('ဘာသာရပ်အလိုက် ရွေးရန်', 'Filter enrolled courses by category', '과목으로 고르기'),
  all: L('အားလုံး', 'All', '전체'),
  done: L('သင်ခန်းစာ {total} ခုအနက် {done} ခု ပြီးသည်', '{done} of {total} lessons completed', '{total}강 중 {done}강 완료'),
  open: L('သင်တန်း အသေးစိတ် ကြည့်ရန်', 'Open Course Details', '강좌 자세히 보기'),
}

export default function MyCoursesSection({ courses, onOpenCourseDetails, heading: Heading = 'h2' }) {
  const { t, n } = useLang()
  const [selected, setSelected] = useState(null)
  const shown = selected ? courses.filter((course) => course.category === selected) : courses

  return (
    <section className="dash-section" aria-labelledby="my-courses-heading">
      <div className="dash-section__header dash-section__header--wrap">
        <div>
          <Heading id="my-courses-heading" className="dash-section__title">
            {t(TEXT.title)}
          </Heading>
          <p className="dash-section__subtitle">{t(TEXT.body)}</p>
        </div>

        <div className="my-courses__filters" role="group" aria-label={t(TEXT.filter)}>
          {[null, ...DASHBOARD_COURSE_CATEGORIES].map((category) => (
            <button
              key={category ?? 'all'}
              type="button"
              className={`dash-filter-pill ${selected === category ? 'dash-filter-pill--active' : ''}`}
              onClick={() => setSelected(category)}
              aria-pressed={selected === category}
            >
              {category ? <Category name={category} /> : t(TEXT.all)}
            </button>
          ))}
        </div>
      </div>

      <div className="my-courses__grid">
        {shown.map((course) => (
          <article key={course.id} className="my-course-card">
            <div className="my-course-card__top">
              <span className={`pastel-tag pastel-tag--${course.thumbnailTheme}`}>
                <Category name={course.category} />
              </span>
              <span className="my-course-card__code">{course.code}</span>
            </div>

            <h3 className="my-course-card__title">{t(course.title)}</h3>
            <p className="my-course-card__summary">{t(course.summary)}</p>
            <p className="my-course-card__instructor">
              <SampleInstructor name={course.instructor} />
            </p>

            <div className="my-course-card__progress">
              <div className="my-course-card__progress-row">
                <span className="my-course-card__completed">
                  {fill(t(TEXT.done), { done: n(course.completedLessons), total: n(course.totalLessons) })}
                </span>
                <span className="my-course-card__pct">{n(course.progressPercent)}%</span>
              </div>
              <ProgressBar course={course} />
            </div>

            <div className="my-course-card__actions">
              <button type="button" className="btn dash-btn-pastel" onClick={() => onOpenCourseDetails(course)}>
                {t(TEXT.open)}
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
