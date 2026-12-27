import { countLessons, findLevel } from '../data/courses'
import { L, useLang } from '../lib/lang'
import { formatMmk, getDemoCoursePrice, hasPurchasedCourse } from '../lib/payment'
import ExamArt from './ExamArt'
import Icon from './Icons'

const TEXT = {
  first: L('ပထမဆုံး ဖွင့်ရန် စီစဉ်ထား', 'Planned to open first', '첫 개설 예정'),
  planned: L('စီစဉ်ဆဲ', 'Planned', '준비 중'),
  lessons: L('သင်ခန်းစာ', 'lessons', '강'),
  price: L('ဈေးနှုန်း မသတ်မှတ်ရသေးပါ', 'Price not set yet', '가격 미정'),
  demoPrice: L('စမ်းသပ်ဈေး -', 'Demo:', '예시:'),
  buyDemo: L('ဝယ်ယူရန် (Demo)', 'Buy Course (Demo)', '강좌 구매 (예시)'),
  owned: L('ဝယ်ယူပြီး (Demo)', 'Purchased (Demo)', '구매 완료 (예시)'),
  openCourse: L('သင်တန်း ဖွင့်ရန်', 'Open course', '강좌 열기'),
  free: L('အခမဲ့', 'Free', '무료'),
  view: L('သင်တန်း ကြည့်ရန်', 'View course', '강좌 보기'),
}

const SHOWN_LESSONS = 3

export default function PlanCard({ course }) {
  const { t, n, lang } = useLang()
  const lessons = course.units.flatMap((unit) => unit.lessons).slice(0, SHOWN_LESSONS)
  const demoPrice = getDemoCoursePrice(course.slug)
  const isOwned = hasPurchasedCourse(course.slug)

  return (
    <article className={`card tone-${course.exam}`}>
      <a className="card__link" href={`#/course/${course.slug}`}>
        <span className="card__cover">
          <span className="card__code">{course.code}</span>
          <ExamArt exam={course.exam} letter={course.letter} />
        </span>
        <span className="card__body">
          <span className={course.first ? 'pill pill--first' : 'pill'}>
            {t(course.first ? TEXT.first : TEXT.planned)}
          </span>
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
        </span>
      </a>

      <div className="card__foot card__foot--actions">
        <span>
          {isOwned
            ? t(TEXT.owned)
            : demoPrice
              ? `${t(TEXT.demoPrice)} ${formatMmk(demoPrice.amountMmk, lang)}`
              : t(TEXT.price)}
        </span>
        <div className="card__foot-links">
          {isOwned ? (
            <a className="card__demo-buy" href={`#/classroom/${course.slug}`}>
              {t(TEXT.openCourse)}
            </a>
          ) : (
            demoPrice && (
              <a
                className="card__demo-buy"
                href={`#/checkout/${course.slug}`}
              >
                {t(TEXT.buyDemo)}
              </a>
            )
          )}
          <a className="card__go" href={`#/course/${course.slug}`}>
            {t(TEXT.view)} <Icon name="arrow" size={17} />
          </a>
        </div>
      </div>
    </article>
  )
}
