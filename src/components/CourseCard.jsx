import { DIFFICULTY_NAMES } from '../data/coursesData'
import { SHARED, categoryName, priceOf } from '../data/catalogue'
import { L, fill, useLang } from '../lib/lang'
import { ArrowRightIcon, ClockSmallIcon, PlaySmallIcon } from './Icons'
import Facts from './Facts'
import TeacherPhoto from './TeacherPhoto'
import './CourseCard.css'

const TEXT = {
  demo: L('နမူနာ သင်တန်း', 'Sample course', '예시 강좌'),
  teacher: L('ဆရာ', 'Teacher', '선생님'),
  noTeacher: L('ဆရာ ရွေးချယ်ဆဲ', 'Teacher to be announced', '선생님 섭외 중'),
  view: L('အသေးစိတ်', 'View course', '강좌 보기'),
}

const ACCENT = { korean: 'navy', ielts: 'slate', ged: 'steel', igcse: 'steel' }

/** One card for every course. A planned one says that it is coming, and has no teacher or price yet. */
export default function CourseCard({ course }) {
  const { t, n } = useLang()
  const thumbClass = `catalog-card__thumb catalog-card__thumb--${ACCENT[course.exam]}`

  return (
    <article className="catalog-card">
      <div className={thumbClass}>
        <div className="catalog-card__thumb-top">
          <span className="catalog-card__category">{t(categoryName(course.exam))}</span>
          {(course.sample || course.planned) && (
            <span className={`catalog-card__demo-badge ${course.planned ? 'catalog-card__demo-badge--soon' : ''}`}>
              {t(course.planned ? SHARED.soon : TEXT.demo)}
            </span>
          )}
        </div>
        <div className="catalog-card__thumb-bottom">
          <span className="catalog-card__thumb-label">
            {t(course.stage)}
          </span>
        </div>
      </div>

      <div className="catalog-card__body">
        <h3 className="catalog-card__title">{t(course.title)}</h3>
        <p className="catalog-card__description">{t(course.intro)}</p>

        <div className="catalog-card__instructor">
          <TeacherPhoto teacher={course.teacher ?? {}} />
          <p>
            <span className="catalog-card__instructor-name">{t(course.teacher?.name ?? TEXT.noTeacher)}</span>
            {course.teacher && <span className="catalog-card__instructor-role">{t(TEXT.teacher)}</span>}
          </p>
          <span className="catalog-card__difficulty">{t(DIFFICULTY_NAMES[course.level])}</span>
        </div>

        <div className="catalog-card__footer">
          <p className="catalog-card__price">
            <strong>{priceOf(course.price, { t, n })}</strong>
            <span className="catalog-card__duration">
              <ClockSmallIcon size={15} />
              <span>
                <Facts items={[fill(t(SHARED.lessons), { count: n(course.lessons) }), course.days && fill(t(SHARED.days), { count: n(course.days) })]} />
              </span>
            </span>
          </p>
          {course.taster && (
            <a className="btn btn-secondary catalog-card__btn" href={`#/lesson/${course.taster}`}>
              <PlaySmallIcon size={14} />
              {t(SHARED.taster)}
            </a>
          )}
          <a className="btn btn-primary catalog-card__btn" href={`#/courses/${course.slug}`}>
            {t(TEXT.view)}
            <ArrowRightIcon size={15} />
          </a>
        </div>
      </div>
    </article>
  )
}
