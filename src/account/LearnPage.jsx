import Progress from '../components/Progress'
import { SHARED, priceOf, timeLeft } from '../data/catalogue'
import Icon from '../study/Icons'
import { useApi } from '../lib/account'
import { L, fill, useLang } from '../lib/lang'
import { Loaded } from './Form'

const TEXT = {
  mine: L('ကိုယ့်သင်တန်းများ', 'My courses', '내 강좌'),
  none: L(
    'သင်တန်း မရှိသေးပါဘူး။ ဝယ်ထားတဲ့ သင်တန်းတွေက ဒီနေရာမှာ ပေါ်လာပါမယ်။ အခုတော့ အခမဲ့သင်ခန်းစာကို စလေ့လာနိုင်ပါတယ်။',
    'You have no courses yet. The courses you buy appear here. Until then, try the free lesson.',
    '아직 강좌가 없습니다. 구매한 강좌가 여기에 나타납니다. 그동안 무료 강의를 들어 보세요.',
  ),
  free: L('အခမဲ့သင်ခန်းစာ', 'Free lesson', '무료 강의'),
  browse: L('သင်တန်းများ ကြည့်ရန်', 'See the courses', '강좌 살펴보기'),
  last: L('ရပ်ထားတဲ့နေရာကနေ ဆက်ကြည့်ပါ', 'Pick up where you stopped', '이어서 듣기'),
  resume: L('ဆက်ကြည့်ရန်', 'Continue', '이어서 듣기'),
  start: L('စကြည့်ရန်', 'Start', '강의 시작하기'),
  review: L('သင်ခန်းစာတွေ ပြန်ကြည့်ရန်', 'Watch again', '다시 보기'),
  again: L('ပြန်ဝယ်ရန်', 'Buy again', '다시 구매하기'),
  from: L('{time} ကနေ ဆက်ပါမယ်', 'From {time}', '{time}부터'),
  quizzes: L('ဉာဏ်စမ်း {count} ခု ဖြေပြီး', '{count} quizzes done', '퀴즈 {count}개 완료'),
  history: L('ဝယ်ယူမှု မှတ်တမ်း', 'Purchases', '구매 내역'),
  test: L('စမ်းသပ်ငွေပေးချေမှု', 'Test payment', '시험 결제'),
}

const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`

/** The student's own page: what to watch next, every bought course, and the purchases. */
export function LearnPage() {
  const { t } = useLang()
  const list = useApi('/learn')
  return (
    <div className="wrap page">
      <h1>{t(TEXT.mine)}</h1>
      <Loaded from={list}>
        {({ courses, purchases }) => {
          const last = courses.find((course) => course.active && course.watchedAt && course.next)
          return (
            <>
              {courses.length === 0 && (
                <>
                  <p className="empty">{t(TEXT.none)}</p>
                  <div className="actions">
                    <a className="button" href="#/courses">
                      {t(TEXT.browse)}
                    </a>
                    <a className="button button--quiet" href="#/free">
                      {t(TEXT.free)}
                    </a>
                  </div>
                </>
              )}
              {last && <Resume course={last} />}
              {courses.length > 0 && (
                <ul className="mine">
                  {courses.map((course) => (
                    <Mine key={course.slug} course={course} />
                  ))}
                </ul>
              )}
              {purchases.length > 0 && <Purchases rows={purchases} />}
            </>
          )
        }}
      </Loaded>
    </div>
  )
}

function Resume({ course }) {
  const { t, n } = useLang()
  const { next } = course
  return (
    <a className="resume" href={`#/lesson/${next.id}`}>
      <span className="resume__play" aria-hidden="true">
        <Icon name="play" size={28} />
      </span>
      <span>
        <span className="resume__label">{t(TEXT.last)}</span>
        <strong>{t(next.title)}</strong>
        <span className="small">
          {[t(course.title), next.seconds > 0 && fill(t(TEXT.from), { time: n(clock(next.seconds)) })].filter(Boolean).join(' · ')}
        </span>
      </span>
    </a>
  )
}

function Mine({ course }) {
  const { t, n } = useLang()
  const { active, next, slug } = course
  return (
    <li className={active ? '' : 'mine__ended'}>
      <p className="small">{t(course.teacher)}</p>
      <h2>
        <a href={`#/courses/${slug}`}>{t(course.title)}</a>
      </h2>
      <p className="mine__time">{active ? timeLeft(course.endsAt, { t, n }) : t(SHARED.ended)}</p>
      <Progress done={course.done} total={course.lessons} />
      {course.practised > 0 && <p className="small">{fill(t(TEXT.quizzes), { count: n(course.practised) })}</p>}
      <div className="actions">
        {active && next && (
          <a className="button" href={`#/lesson/${next.id}`}>
            <Icon name="play" size={18} />
            {t(course.watchedAt ? TEXT.resume : TEXT.start)}
          </a>
        )}
        {active && !next && (
          <a className="button button--quiet" href={`#/courses/${slug}`}>
            {t(TEXT.review)}
          </a>
        )}
        {!active && course.onSale && (
          <a className="button" href={`#/courses/${slug}`}>
            {t(TEXT.again)}
          </a>
        )}
      </div>
    </li>
  )
}

function Purchases({ rows }) {
  const { t, n, date } = useLang()
  return (
    <section className="history">
      <h2>{t(TEXT.history)}</h2>
      <ul className="rows">
        {rows.map((row) => (
          <li key={row.id}>
            <span>
              <strong>{t(row.title)}</strong>
              <span className="small">
                {[date(row.at), row.days && fill(t(SHARED.days), { count: n(row.days) }), row.method === 'test' && t(TEXT.test)].filter(Boolean).join(' · ')}
              </span>
            </span>
            <span className="history__price">{row.amount && priceOf(row.amount, { t, n })}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
