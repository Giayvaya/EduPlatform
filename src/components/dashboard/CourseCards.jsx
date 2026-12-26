import { useState } from 'react'
import { CATEGORY_NAMES } from '../../data/dashboardData'
import { L, fill, useLang } from '../../lib/lang'
import Icon from '../../study/Icons'
import { CourseProgress } from './CourseRoom'
import './CourseCards.css'

const TEXT = {
  mine: L('ကိုယ့်သင်တန်းများ', 'My courses', '내 강좌'),
  filter: L('ဘာသာရပ်အလိုက် ရွေးရန်', 'Filter by subject', '과목으로 고르기'),
  all: L('အားလုံး', 'All', '전체'),
  enter: L('သင်တန်းထဲ ဝင်ရန်', 'Open the course', '강좌 들어가기'),
  fresh: L('အဖြေအသစ် {count} ခု', 'New answers: {count}', '새 답변 {count}개'),
}

/**
 * The courses a person has. A card opens the course, where its lessons, quizzes and notes are.
 * Each course: { id, href, category, title, teacher, note, done, total, ended, fresh }.
 */
export default function CourseCards({ courses }) {
  const { t, n } = useLang()
  const [category, setCategory] = useState(null)
  const categories = [...new Set(courses.map((course) => course.category))]
  const name = (item) => (CATEGORY_NAMES[item] ? t(CATEGORY_NAMES[item]) : item)
  return (
    <section aria-labelledby="my-courses">
      <div className="my-cards__top">
        <h2 id="my-courses">{t(TEXT.mine)}</h2>
        {categories.length > 1 && (
          <div className="dashboard__filters" role="group" aria-label={t(TEXT.filter)}>
            {[null, ...categories].map((item) => (
              <button key={item ?? 'all'} type="button" className="dashboard__filter" aria-pressed={category === item} onClick={() => setCategory(item)}>
                {item ? name(item) : t(TEXT.all)}
              </button>
            ))}
          </div>
        )}
      </div>
      <ul className="my-cards">
        {courses
          .filter((course) => !category || course.category === category)
          .map((course) => (
            <li key={course.id}>
              <a className={`my-card ${course.ended ? 'my-card--ended' : ''}`} href={course.href}>
                <span className={`my-card__band my-card__band--${course.category.slice(0, 3).toLowerCase()}`}>
                  <span>{name(course.category)}</span>
                  {course.fresh > 0 && <b>{fill(t(TEXT.fresh), { count: n(course.fresh) })}</b>}
                </span>
                <div className="my-card__body">
                  <h3>{t(course.title)}</h3>
                  <span className="my-card__teacher">{course.teacher}</span>
                  <CourseProgress done={course.done} total={course.total} />
                  <span className="my-card__foot">
                    <span>{course.note}</span>
                    <span className="my-card__enter">
                      {t(TEXT.enter)}
                      <Icon name="arrow" size={16} />
                    </span>
                  </span>
                </div>
              </a>
            </li>
          ))}
      </ul>
    </section>
  )
}
