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
  first: L('ပထမဆုံး သင်ခန်းစာ', 'First lesson', '첫 강의'),
  next: L('နောက် သင်ခန်းစာ', 'Next lesson', '다음 강의'),
  finished: L('သင်ခန်းစာ အားလုံး ပြီးပါပြီ', 'All lessons are finished', '모든 강의를 마쳤습니다'),
  enter: L('သင်တန်းထဲ ဝင်ရန်', 'Open the course', '강좌 들어가기'),
  fresh: L('အဖြေအသစ် {count} ခု', 'New answers: {count}', '새 답변 {count}개'),
}

/**
 * The courses a person has. A card opens the course, where its lessons, quizzes and notes are.
 * Each course: { id, href, category, title, facts, done, total, next, ended, fresh }. `next` is the title of the lesson to go on with.
 */
export default function CourseCards({ courses }) {
  const { t, n } = useLang()
  const [category, setCategory] = useState(null)
  const categories = [...new Set(courses.map((course) => course.category))]
  const name = (item) => (CATEGORY_NAMES[item] ? t(CATEGORY_NAMES[item]) : item)
  return (
    <section aria-labelledby="my-courses">
      <div className="my-cards__top">
        <h2 id="my-courses" className="my-cards__title">{t(TEXT.mine)}</h2>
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
                  <span className="my-card__facts">
                    {course.facts.filter(Boolean).map((fact) => (
                      <span key={fact}>{fact}</span>
                    ))}
                  </span>
                  <CourseProgress done={course.done} total={course.total} />
                  {course.total > 0 && course.done === course.total ? (
                    <span className="my-card__next my-card__next--finished">
                      <Icon name="check" size={18} />
                      <span>{t(TEXT.finished)}</span>
                    </span>
                  ) : (
                    course.next && (
                      <span className="my-card__next">
                        <Icon name="play" size={18} />
                        <span>
                          <small>{t(course.done > 0 ? TEXT.next : TEXT.first)}</small>
                          {t(course.next)}
                        </span>
                      </span>
                    )
                  )}
                </div>
                <span className="my-card__enter">
                  {t(TEXT.enter)}
                  <Icon name="arrow" size={18} />
                </span>
              </a>
            </li>
          ))}
      </ul>
    </section>
  )
}

/** Grey shapes in place of the cards while they are on the way. */
export function CardsLoading({ label }) {
  return (
    <div>
      <p role="status" className="sr-only">
        {label}
      </p>
      <div className="my-cards" aria-hidden="true">
        {[1, 2, 3].map((number) => (
          <div key={number} className="dashboard__loading dashboard__loading--card" />
        ))}
      </div>
    </div>
  )
}
