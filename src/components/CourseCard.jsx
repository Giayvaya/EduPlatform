import { countLessons, findExam, findLevel } from '../data/courses'
import { L, useLang } from '../lib/lang'

const TEXT = {
  first: L('ပထမဆုံး ဖွင့်ရန် စီစဉ်ထား', 'Planned to open first', '첫 개설 예정'),
  planned: L('စီစဉ်ဆဲ', 'Planned', '준비 중'),
  lessons: L('သင်ခန်းစာ', 'lessons', '강'),
  price: L('ဈေးနှုန်း မသတ်မှတ်ရသေးပါ', 'Price not set yet', '가격 미정'),
}

export default function CourseCard({ course }) {
  const { t, n } = useLang()
  return (
    <a className={`card card--${course.exam}`} href={`#/course/${course.slug}`}>
      <span className="card__code">
        {course.code}
        <b aria-hidden="true">{findExam(course.exam).mark}</b>
      </span>
      <span className="card__body">
        <span className="card__status">
          {t(course.first ? TEXT.first : TEXT.planned)}
        </span>
        <strong className="card__title">{t(course.title)}</strong>
        <span className="card__summary">{t(course.summary)}</span>
        <span className="card__meta">
          <span>{t(findLevel(course.level).name)}</span>
          <span>
            {n(countLessons(course))} {t(TEXT.lessons)}
          </span>
          <span>{t(TEXT.price)}</span>
        </span>
      </span>
    </a>
  )
}
