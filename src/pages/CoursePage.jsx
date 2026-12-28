import { useState } from 'react'
import { ErrorNote } from '../account/Form'
import PageBand, { PageParts } from '../components/PageBand'
import Progress from '../components/Progress'
import TeacherPhoto from '../components/TeacherPhoto'
import { DIFFICULTY_NAMES } from '../data/coursesData'
import { SHARED, categoryName, linesOf, priceOf, timeLeft, waitingError, waitingTitle } from '../data/catalogue'
import { LESSON_MB_360P, LESSON_MINUTES } from '../data/courses'
import { useApi, useSession } from '../lib/account'
import { L, fill, useLang } from '../lib/lang'
import Icon from '../study/Icons'
import './catalogue.css'

const TEXT = {
  price: L('ဈေးနှုန်း', 'Price', '가격'),
  size: L('ပါဝင်တာ', 'Length', '구성'),
  period: L('ကြည့်လို့ရတဲ့ကာလ', 'Access', '수강 기간'),
  level: L('အဆင့်', 'Level', '난이도'),
  language: L('စာအုပ် ဘာသာစကား', 'Materials in', '자료 언어'),
  buy: L('ဝယ်ရန်', 'Buy', '구매하기'),
  notYet: L(
    'ငွေပေးချေမှုစနစ်ကို ပြင်ဆင်နေလို့ အခု ဝယ်လို့မရသေးပါဘူး။',
    'You can’t buy this course yet because payment isn’t ready.',
    '결제 준비 중이라 아직 구매할 수 없습니다.',
  ),
  tasterNow: L('အခမဲ့ သင်ခန်းစာကိုတော့ ကြည့်နိုင်ပါတယ်။', 'You can still watch the free lesson.', '맛보기 강의는 지금 볼 수 있습니다.'),
  again: L('ပြန်ဝယ်ရန်', 'Buy again', '다시 구매하기'),
  taster: L('အခမဲ့သင်ခန်းစာ ကြည့်ရန်', 'Watch the free lesson', '맛보기 강의 보기'),
  owned: L('လေ့လာနေပါတယ်', 'Enrolled', '수강 중'),
  resume: L('ဆက်ကြည့်ရန်', 'Continue', '이어서 듣기'),
  start: L('သင်ခန်းစာ ကြည့်ရန်', 'Watch the lessons', '강의 듣기'),
  about: L('မိတ်ဆက်', 'About', '강좌 정보'),
  lessons: L('သင်ခန်းစာများ', 'Lessons', '강의 목록'),
  inside: L('ပါဝင်တာများ', 'What you get', '강좌 구성'),
  parts: L('ဒီစာမျက်နှာမှာ ပါတာတွေ', 'On this page', '이 페이지의 내용'),
  place: L('သင်ရိုးထဲက အဆင့်', 'Where it fits in the curriculum', '커리큘럼 단계'),
  step: L('အဆင့် {count}', 'Step {count}', '{count}단계'),
  audience: L('ဘယ်သူတွေအတွက်လဲ', 'Who it is for', '이런 분께 추천합니다'),
  goals: L('ဘာတွေ တတ်လာမလဲ', 'What you will learn', '배울 내용'),
  list: L('သင်ခန်းစာ စာရင်း', 'Lessons', '강의 목록'),
  dataNote: L('MB က 360p နဲ့ ကြည့်ရင် ကုန်မယ့် ခန့်မှန်းဒေတာပါ။', 'MB shows the estimated data use at 360p.', 'MB는 360p로 볼 때의 예상 데이터 사용량입니다.'),
  page: L('စာအုပ် စာမျက်နှာ {count}', 'Textbook p. {count}', '교재 {count}쪽'),
  free: L('အခမဲ့', 'Free', '맛보기'),
  done: L('ပြီးပါပြီ', 'Completed', '완료'),
  locked: L('ဝယ်ပြီးမှ ကြည့်လို့ရပါမယ်', 'Unlocks when you buy the course', '구매하면 볼 수 있습니다'),
  noLessons: L('သင်ခန်းစာတွေ ပြင်ဆင်နေပါတယ်။', 'The lessons are coming soon.', '강의를 준비하고 있습니다.'),
  book: L('စာအုပ် PDF', 'Textbook PDF', '교재 PDF'),
  ask: L('အမေးအဖြေ', 'Q&A', 'Q&A'),
  test: L('သင်တန်းစာမေးပွဲ', 'Course test', '강좌 시험'),
  questions: L('မေးခွန်း {count} ခု', '{count} {count|question|questions}', '문제 {count}개'),
  included: L('ဒီသင်တန်းမှာ ပါတာတွေ', 'What you get', '강좌 구성'),
}

// `needs` names a part that the course may not have yet. It is promised only when it is there.
const INCLUDED = [
  { icon: 'play', text: L('သင်ခန်းစာ ဗီဒီယို အားလုံး', 'All lesson videos', '전체 강의 영상') },
  { icon: 'check', text: L('သင်ခန်းစာတိုင်းအတွက် ဉာဏ်စမ်း', 'A quiz for every lesson', '강의별 퀴즈') },
  { icon: 'page', text: L('အနှစ်ချုပ် PDF', 'Summary PDF', '핵심 요약 PDF') },
  { icon: 'clock', needs: 'exam', text: L('သင်တန်းအဆုံး စာမေးပွဲ', 'End-of-course test', '강좌 마무리 시험') },
  { icon: 'speech', text: L('မရှင်းတာ မေးလို့ရတဲ့ အမေးအဖြေ', 'Q&A for your questions', '궁금한 점을 묻는 Q&A') },
  { icon: 'book', needs: 'book', text: L('ပုံနှိပ်လို့ရတဲ့ စာအုပ် PDF', 'Printable textbook PDF', '인쇄용 교재 PDF') },
]
const LANGUAGE_NAMES = {
  my: L('မြန်မာ', 'Burmese', '미얀마어'),
  en: L('အင်္ဂလိပ်', 'English', '영어'),
  ko: L('ကိုရီးယား', 'Korean', '한국어'),
}

export default function CoursePage({ slug }) {
  const { t } = useLang()
  const page = useApi(`/courses/${slug}`)
  if (page.data) {
    return (
      <div className="study">
        <Course {...page.data} />
      </div>
    )
  }
  return (
    <div className="study">
      <div className="wrap page">
        <a className="text-link" href="#/courses">
          <Icon name="back" size={18} />
          {t(SHARED.courses)}
        </a>
        <h1>{t(waitingTitle(page.error))}</h1>
        <ErrorNote error={waitingError(page.error)} />
      </div>
    </div>
  )
}

/** What a person can do with the course now: watch it, buy it, or buy it again. */
function CourseAction({ course, lessons, book, owned, ended, endsAt, next }) {
  const { t, n } = useLang()
  const { payments } = useSession()
  const [asked, setAsked] = useState(false)
  if (owned) {
    const done = lessons.filter((lesson) => lesson.done).length
    const open = next ?? lessons.find((lesson) => lesson.ready)?.id
    return (
      <>
        <p className="course-page__state">
          <strong>{t(TEXT.owned)}</strong> {timeLeft(endsAt, { t, n })}
        </p>
        <Progress done={done} total={lessons.length} />
        {open && (
          <a className="button" href={`#/lesson/${open}`}>
            <Icon name="play" size={18} />
            {t(done > 0 && next ? TEXT.resume : TEXT.start)}
          </a>
        )}
        {book && (
          <a className="button button--quiet" href={`/api/courses/${course.slug}/book`} target="_blank" rel="noreferrer">
            <Icon name="book" size={18} />
            {t(TEXT.book)}
          </a>
        )}
        <a className="button button--quiet" href={`#/learn/course/${course.slug}/questions`}>
          <Icon name="speech" size={18} />
          {t(TEXT.ask)}
        </a>
      </>
    )
  }
  return (
    <>
      {ended && <p className="course-page__state">{t(SHARED.ended)}</p>}
      {payments === 'off' ? (
        <button type="button" className="button" onClick={() => setAsked(true)}>
          {t(ended ? TEXT.again : TEXT.buy)}
        </button>
      ) : (
        <a className="button" href={`#/courses/${course.slug}/buy`}>
          {t(ended ? TEXT.again : TEXT.buy)}
        </a>
      )}
      {course.taster && (
        <a className="button button--quiet" href={`#/lesson/${course.taster}`}>
          <Icon name="play" size={18} />
          {t(TEXT.taster)}
        </a>
      )}
      <p role="status">{asked && [TEXT.notYet, course.taster && TEXT.tasterNow].filter(Boolean).map(t).join(' ')}</p>
    </>
  )
}

function Course({ course, teacher, stages, lessons, hidden, book, exam, ...state }) {
  const { t, n } = useLang()
  const count = (text, value) => fill(t(text), { count: n(value) })
  const facts = [
    [TEXT.size, count(SHARED.lessons, course.lessons)],
    [TEXT.period, course.days ? count(SHARED.days, course.days) : t(SHARED.noEnd)],
    [TEXT.level, t(DIFFICULTY_NAMES[course.level])],
    [TEXT.language, t(LANGUAGE_NAMES[course.lang])],
  ]
  const goals = linesOf(t(course.goals))
  const parts = [
    { id: 'about-course', name: t(TEXT.about) },
    { id: 'lesson-list', name: t(TEXT.lessons) },
    { id: 'included', name: t(TEXT.inside) },
  ]
  return (
    <>
      <PageBand
        // The teacher of a course that is no longer sold may be gone from the site too.
        back={teacher && !(hidden && state.owned) ? { href: `#/courses/teacher/${teacher.slug}`, name: t(teacher.name) } : { href: '#/courses', name: t(SHARED.courses) }}
      >
        <p className="tags">
          <span className="pill">{t(categoryName(course.exam))}</span>
          {course.sample && <span className="pill pill--first">{t(SHARED.sample)}</span>}
        </p>
        <h1>{t(course.title)}</h1>
        <p className="band__line">{t(course.intro)}</p>
        {teacher && (
          <p className="band__teacher">
            <TeacherPhoto teacher={teacher} />
            {t(teacher.name)}
          </p>
        )}
      </PageBand>

      <div className="wrap page course-page">
        <aside className="course-page__buy" aria-label={t(TEXT.price)}>
          {!state.owned && <p className="course-page__price">{priceOf(course.price, { t, n })}</p>}
          <dl>
            {facts.map(([label, value]) => (
              <div key={label.en}>
                <dt>{t(label)}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <CourseAction course={course} lessons={lessons} book={book} {...state} />
        </aside>

        <div className="course-page__body">
          {hidden && !state.owned && <p className="empty">{t(SHARED.hidden)}</p>}
          <PageParts label={t(TEXT.parts)} parts={parts} />
          <section id="about-course">
            {stages.length > 1 && (
              <>
                <h2>{t(TEXT.place)}</h2>
                <ol className="path">
                  {stages.map((stage, index) => (
                    <li key={stage.id} aria-current={stage.id === course.stageId ? 'step' : undefined}>
                      <span className="small">{count(TEXT.step, index + 1)}</span>
                      {t(stage.name)}
                    </li>
                  ))}
                </ol>
              </>
            )}
            {t(course.audience) && (
              <>
                <h2>{t(TEXT.audience)}</h2>
                <p className="pre">{t(course.audience)}</p>
              </>
            )}
            {goals.length > 0 && (
              <>
                <h2>{t(TEXT.goals)}</h2>
                <ul className="ticks">
                  {goals.map((goal) => (
                    <li key={goal}>
                      <Icon name="check" size={20} />
                      {goal}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
          <section id="lesson-list">
            <h2>{t(TEXT.list)}</h2>
            {lessons.length === 0 ? (
              <p className="empty">{t(TEXT.noLessons)}</p>
            ) : (
              <>
                <ol className="lesson-list">
                  {lessons.map((lesson, index) => (
                    <LessonRow key={lesson.id} lesson={lesson} number={index + 1} />
                  ))}
                  {exam && <TestRow slug={course.slug} exam={exam} />}
                </ol>
                <p className="small">{t(TEXT.dataNote)}</p>
              </>
            )}
          </section>
          <section id="included">
            <h2>{t(TEXT.included)}</h2>
            <ul className="included">
              {INCLUDED.filter((item) => !item.needs || { book, exam }[item.needs]).map((item) => (
                <li key={item.text.en}>
                  <Icon name={item.icon} size={24} />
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

/** The test stands at the end of the lessons. */
function TestRow({ slug, exam }) {
  const { t, n } = useLang()
  const body = (
    <>
      <b aria-hidden="true">
        <Icon name="pencil" size={20} />
      </b>
      <span>
        <strong>{t(TEXT.test)}</strong>
        <span className="small">
          {[fill(t(TEXT.questions), { count: n(exam.questions) }), fill(t(SHARED.minutes), { count: n(exam.minutes) })].join(' · ')}
        </span>
      </span>
      <Icon name={exam.open ? 'arrow' : 'lock'} size={20} />
      {!exam.open && <span className="sr-only">{t(TEXT.locked)}</span>}
    </>
  )
  return <li>{exam.open ? <a href={`#/test/${slug}`}>{body}</a> : <div>{body}</div>}</li>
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
      <b aria-hidden="true">{lesson.done ? <Icon name="check" size={20} /> : n(number)}</b>
      <span>
        <strong>{t(lesson.title)}</strong>
        <span className="small">
          {lesson.done && <span className="lesson-list__done">{t(TEXT.done)} · </span>}
          {details.join(' · ')}
        </span>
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
