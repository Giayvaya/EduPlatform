import { countLessons, findLevel } from '../data/courses'
import { L, useLang } from '../lib/lang'
import ExamArt from './ExamArt'
import Icon from './Icons'

const TEXT = {
  first: L('ပထမဆုံး ဖွင့်ရန် စီစဉ်ထား', 'Planned to open first', '첫 개설 예정'),
  planned: L('စီစဉ်ဆဲ', 'Planned', '준비 중'),
  lessons: L('သင်ခန်းစာ', 'lessons', '강'),
  price: L('ဈေးနှုန်း မသတ်မှတ်ရသေးပါ', 'Price not set yet', '가격 미정'),
  free: L('အခမဲ့', 'Free', '무료'),
  view: L('သင်တန်း ကြည့်ရန်', 'View course', '강좌 보기'),
}

const SHOWN_LESSONS = 3

export default function CourseCard({ course }) {
  const { t, n } = useLang()
  const lessons = course.units.flatMap((unit) => unit.lessons).slice(0, SHOWN_LESSONS)
  return (
    <a className={`card tone-${course.exam}`} href={`#/course/${course.slug}`}>
      <span className="card__cover">
        <span className="card__code">{course.code}</span>
        <ExamArt exam={course.exam} letter={course.letter} />
      </span>
      <span className="card__body">
        <span className={course.first ? 'pill pill--first' : 'pill'}>{t(course.first ? TEXT.first : TEXT.planned)}</span>
        <strong className="card__title">{t(course.title)}</strong>
        <span className="card__summary">{t(course.summary)}</span>
        <span className="card__lessons">
          {lessons.map((lesson, index) => (
            <span key={lesson.title.en}>
              <i>{n(index + 1)}</i>
              <span>{t(lesson.title)}</span>
              {lesson.preview && <b>{t(TEXT.free)}</b>}
            </span>
          ))}
        </span>
        <span className="card__meta">
          <span>
            <Icon name="level" size={17} />
            {t(findLevel(course.level).name)}
          </span>
          <span>
            <Icon name="book" size={17} />
            {n(countLessons(course))} {t(TEXT.lessons)}
          </span>
        </span>
        <span className="card__foot">
          <span>{t(TEXT.price)}</span>
          <span className="card__go">
            {t(TEXT.view)} <Icon name="arrow" size={17} />
          </span>
        </span>
      </span>
    </a>
  )
}
