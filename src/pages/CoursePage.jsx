import { useState } from 'react'
import { Loaded } from '../account/Form'
import { DIFFICULTY_NAMES } from '../data/coursesData'
import { SHARED, categoryName, groupDigits, linesOf, waitingTitle } from '../data/catalogue'
import { LESSON_MB_360P, LESSON_MINUTES } from '../data/courses'
import { useApi } from '../lib/account'
import { L, fill, useLang } from '../lib/lang'
import Icon from '../study/Icons'
import './catalogue.css'

const TEXT = {
  price: L('ဈေးနှုန်း', 'Price', '가격'),
  size: L('သင်ခန်းစာ', 'Lessons', '강의'),
  period: L('ကြည့်လို့ရတဲ့ကာလ', 'Access', '수강 기간'),
  level: L('အဆင့်', 'Level', '난이도'),
  language: L('စာရွက်စာတမ်း ဘာသာစကား', 'Language of the materials', '자료 언어'),
  buy: L('ဝယ်ရန်', 'Buy', '구매하기'),
  notYet: L(
    'ငွေပေးချေမှုစနစ်ကို ပြင်ဆင်နေလို့ အခု ဝယ်လို့မရသေးပါဘူး။ အခမဲ့ သင်ခန်းစာကိုတော့ ကြည့်နိုင်ပါတယ်။',
    'You cannot buy yet, because payment is still being prepared. You can watch the free lesson now.',
    '결제를 준비하고 있어 아직 구매할 수 없습니다. 맛보기 강의는 지금 볼 수 있습니다.',
  ),
  start: L('သင်ခန်းစာ ကြည့်ရန်', 'Watch the lessons', '강의 듣기'),
  audience: L('ဘယ်သူတွေအတွက်လဲ', 'Who it is for', '이런 학생에게'),
  goals: L('ဘာတွေ တတ်လာမလဲ', 'What you will learn', '배우는 것'),
  list: L('သင်ခန်းစာ စာရင်း', 'Lesson list', '강의 목록'),
  dataNote: L('MB က 360p နဲ့ ကြည့်ရင် ကုန်မယ့် ခန့်မှန်းဒေတာပါ။', 'MB is the estimated data at 360p.', 'MB는 360p로 볼 때의 예상 데이터입니다.'),
  page: L('စာအုပ် စာမျက်နှာ {count}', 'Textbook p. {count}', '교재 {count}쪽'),
  free: L('အခမဲ့', 'Free', '맛보기'),
  locked: L('ဝယ်ပြီးမှ ကြည့်လို့ရပါမယ်', 'Opens when you buy the course', '구매하면 열립니다'),
  noLessons: L('သင်ခန်းစာတွေ ပြင်ဆင်နေပါတယ်။', 'The lessons are being prepared.', '강의를 준비하고 있습니다.'),
  included: L('ဒီသင်တန်းမှာ ပါတာတွေ', 'What you get', '구매하면 쓸 수 있는 것'),
}

const INCLUDED = [
  { icon: 'play', text: L('သင်ခန်းစာ ဗီဒီယို အားလုံး', 'All lesson videos', '모든 강의 영상') },
  { icon: 'check', text: L('သင်ခန်းစာတိုင်းအတွက် ဉာဏ်စမ်း', 'A quiz for every lesson', '강의마다 퀴즈') },
  { icon: 'book', text: L('အနှစ်ချုပ် PDF', 'Short report PDF', '짧은 요약 PDF') },
  { icon: 'clock', text: L('သင်တန်းအဆုံး စာမေးပွဲ', 'A test at the end of the course', '강좌 끝 시험') },
  { icon: 'book', text: L('ပုံနှိပ်လို့ရတဲ့ စာအုပ် PDF', 'Textbook PDF to print', '인쇄할 수 있는 교재 PDF') },
]
const LANGUAGE_NAMES = {
  my: L('မြန်မာ', 'Burmese', '미얀마어'),
  en: L('အင်္ဂလိပ်', 'English', '영어'),
  ko: L('ကိုရီးယား', 'Korean', '한국어'),
}

export default function CoursePage({ slug }) {
  const { t } = useLang()
  const page = useApi(`/courses/${slug}`)
  return (
    <div className="study">
      <div className="wrap page">
        {!page.data && (
          <>
            <a className="text-link" href="#/courses">
              <Icon name="back" size={18} />
              {t(SHARED.courses)}
            </a>
            <h1>{t(waitingTitle(page.error))}</h1>
          </>
        )}
        {(page.data || (page.error && page.error.code !== 'not_found')) && <Loaded from={page}>{(data) => <Course {...data} />}</Loaded>}
      </div>
    </div>
  )
}

function Course({ course, lessons, owned, hidden }) {
  const { t, n } = useLang()
  const [asked, setAsked] = useState(false)
  const count = (text, value) => fill(t(text), { count: n(value) })
  const first = lessons.find((lesson) => lesson.ready) ?? lessons[0]
  const facts = [
    [TEXT.price, course.price ? count(SHARED.price, groupDigits(course.price)) : t(SHARED.noPrice)],
    [TEXT.size, count(SHARED.lessons, course.lessons)],
    [TEXT.period, course.days ? count(SHARED.days, course.days) : t(SHARED.soon)],
    [TEXT.level, t(DIFFICULTY_NAMES[course.level])],
    [TEXT.language, t(LANGUAGE_NAMES[course.lang])],
  ]
  const goals = linesOf(t(course.goals))
  return (
    <>
      {hidden && <p className="empty">{t(SHARED.hidden)}</p>}
      {course.teacher.slug ? (
        <a className="text-link" href={`#/courses/teacher/${course.teacher.slug}`}>
          <Icon name="back" size={18} />
          {t(course.teacher.name)}
        </a>
      ) : null}
      <div className="course-page">
        <div className="course-page__intro">
          <p className="teacher-top__tags">
            <span className="pill">{t(categoryName(course.exam))}</span>
            {t(course.stage) && <span className="pill">{t(course.stage)}</span>}
            {course.sample && <span className="pill pill--first">{t(SHARED.sample)}</span>}
          </p>
          <h1>{t(course.title)}</h1>
          <p className="lead">{t(course.intro)}</p>
        </div>

        <aside className="course-page__buy">
          <dl>
            {facts.map(([label, value]) => (
              <div key={label.en}>
                <dt>{t(label)}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          {owned && first ? (
            <a className="button" href={`#/lesson/${first.id}`}>
              <Icon name="play" size={18} />
              {t(TEXT.start)}
            </a>
          ) : (
            !owned && (
              <button type="button" className="button" onClick={() => setAsked(true)}>
                {t(TEXT.buy)}
              </button>
            )
          )}
          <p role="status">{asked && t(TEXT.notYet)}</p>
        </aside>

        <div className="course-page__body">
          {t(course.audience) && (
            <section>
              <h2>{t(TEXT.audience)}</h2>
              <p className="pre">{t(course.audience)}</p>
            </section>
          )}
          {goals.length > 0 && (
            <section>
              <h2>{t(TEXT.goals)}</h2>
              <ul className="ticks">
                {goals.map((goal) => (
                  <li key={goal}>
                    <Icon name="check" size={20} />
                    {goal}
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section>
            <h2>{t(TEXT.list)}</h2>
            {lessons.length === 0 ? (
              <p className="empty">{t(TEXT.noLessons)}</p>
            ) : (
              <>
                <ol className="lesson-list">
                  {lessons.map((lesson, index) => (
                    <LessonRow key={lesson.id} lesson={lesson} number={index + 1} />
                  ))}
                </ol>
                <p className="small">{t(TEXT.dataNote)}</p>
              </>
            )}
          </section>
          <section>
            <h2>{t(TEXT.included)}</h2>
            <ul className="ticks">
              {INCLUDED.map((item) => (
                <li key={item.text.en}>
                  <Icon name={item.icon} size={20} />
                  {t(item.text)}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </>
  )
}

function LessonRow({ lesson, number }) {
  const { t, n } = useLang()
  const details = [
    lesson.minutes && fill(t(SHARED.minutes), { count: n(lesson.minutes) }),
    lesson.minutes && `${n(Math.ceil((lesson.minutes * LESSON_MB_360P) / LESSON_MINUTES))} MB`,
    lesson.page && fill(t(TEXT.page), { count: n(lesson.page) }),
  ].filter(Boolean)
  const body = (
    <>
      <b aria-hidden="true">{n(number)}</b>
      <span>
        <strong>{t(lesson.title)}</strong>
        <span className="small">{details.join(' · ')}</span>
      </span>
      {lesson.free && <em>{t(TEXT.free)}</em>}
      {lesson.open && lesson.ready && <Icon name="play" size={20} />}
      {lesson.open && !lesson.ready && <span className="small">{t(SHARED.soon)}</span>}
      {!lesson.open && (
        <>
          <Icon name="lock" size={20} />
          <span className="sr-only">{t(TEXT.locked)}</span>
        </>
      )}
    </>
  )
  return <li>{lesson.open && lesson.ready ? <a href={`#/lesson/${lesson.id}`}>{body}</a> : <div>{body}</div>}</li>
}
