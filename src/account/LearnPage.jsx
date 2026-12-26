import { useEffect, useState } from 'react'
import { BookOpenIcon, DashboardIcon, NotesIcon, QuestionIcon, QuizIcon, ReceiptIcon } from '../components/dashboard/DashboardIcons'
import DashboardSidebar from '../components/dashboard/DashboardSidebar'
import { SHARED, categoryName, categoryOf, priceOf, timeLeft } from '../data/catalogue'
import { CATEGORY_NAMES } from '../data/dashboardData'
import { call, refreshSession, useApi, useSession } from '../lib/account'
import { L, fill, useLang } from '../lib/lang'
import '../pages/DashboardPage.css'
import Icon from '../study/Icons'
import { ErrorNote, Loaded } from './Form'

const TEXT = {
  student: L('ကျောင်းသား', 'Student', '학생'),
  none: L(
    'သင်တန်း မရှိသေးပါဘူး။ ဝယ်ထားတဲ့ သင်တန်းတွေက ဒီနေရာမှာ ပေါ်လာပါမယ်။ အခုတော့ အခမဲ့သင်ခန်းစာကို စလေ့လာနိုင်ပါတယ်။',
    'You have no courses yet. The courses you buy appear here. Until then, try the free lesson.',
    '아직 강좌가 없습니다. 구매한 강좌가 여기에 나타납니다. 그동안 무료 강의를 들어 보세요.',
  ),
  free: L('အခမဲ့သင်ခန်းစာ', 'Free lesson', '무료 강의'),
  browse: L('သင်တန်းများ ကြည့်ရန်', 'See the courses', '강좌 살펴보기'),
  last: L('ရပ်ထားတဲ့နေရာကနေ ဆက်ကြည့်ပါ', 'Pick up where you stopped', '이어서 듣기'),
  from: L('{time} ကနေ ဆက်ပါမယ်', 'From {time}', '{time}부터'),
  courses: L('လေ့လာနေတဲ့ သင်တန်း', 'Courses in progress', '듣고 있는 강좌'),
  lessons: L('ပြီးသွားတဲ့ သင်ခန်းစာ', 'Lessons completed', '완료한 강의'),
  taken: L('ဖြေပြီးတဲ့ ဉာဏ်စမ်း', 'Quizzes taken', '푼 퀴즈'),
  average: L('ပျမ်းမျှ ရမှတ်', 'Average score', '평균 점수'),
  mine: L('ကိုယ့်သင်တန်းများ', 'My courses', '내 강좌'),
  filter: L('ဘာသာရပ်အလိုက် ရွေးရန်', 'Filter by subject', '과목으로 고르기'),
  all: L('အားလုံး', 'All', '전체'),
  resume: L('ဆက်ကြည့်ရန်', 'Continue', '이어서 듣기'),
  start: L('စကြည့်ရန်', 'Start', '강의 시작하기'),
  review: L('ပြန်ကြည့်ရန်', 'Watch again', '다시 보기'),
  again: L('ပြန်ဝယ်ရန်', 'Buy again', '다시 구매하기'),
  next: L('နောက်တစ်ခု - {lesson}', 'Next: {lesson}', '다음: {lesson}'),
  finished: L('သင်ခန်းစာအားလုံး ပြီးပါပြီ', 'Every lesson is finished', '모든 강의를 마쳤습니다'),
  done: L('သင်ခန်းစာ {total} ခုထဲက {done} ခု ({percent}%)', '{done} of {total} lessons ({percent}%)', '강의 {total}개 중 {done}개 ({percent}%)'),
  recent: L('လတ်တလော လေ့လာခဲ့တာ', 'Recently studied', '최근에 들은 강의'),
  noRecent: L('ကြည့်ထားတဲ့ သင်ခန်းစာ မရှိသေးပါဘူး။', 'You have not watched a lesson yet.', '아직 들은 강의가 없습니다.'),
  completed: L('ပြီးပါပြီ', 'Finished', '완료'),
  watching: L('ကြည့်နေဆဲ', 'Not finished', '듣는 중'),
  quizzes: L('ဉာဏ်စမ်း ရမှတ်', 'Quiz scores', '퀴즈 점수'),
  noQuizzes: L(
    'ဖြေထားတဲ့ ဉာဏ်စမ်း မရှိသေးပါဘူး။ သင်ခန်းစာစာမျက်နှာမှာ ဖြေလို့ရပါတယ်။',
    'You have not taken a quiz yet. Quizzes are on the lesson pages.',
    '아직 푼 퀴즈가 없습니다. 퀴즈는 강의 화면에서 풀 수 있습니다.',
  ),
  tests: L('သင်တန်းစာမေးပွဲများ', 'Course tests', '강좌 시험'),
  noTests: L('စာမေးပွဲပါတဲ့ သင်တန်း မရှိသေးပါဘူး။', 'None of your courses has a test yet.', '아직 시험이 있는 강좌가 없습니다.'),
  untaken: L('မဖြေရသေးပါ', 'Not taken yet', '아직 안 봄'),
  running: L('ဖြေနေဆဲ', 'In progress', '보는 중'),
  passed: L('အောင်ပါတယ်', 'Passed', '합격'),
  failed: L('မအောင်သေးပါဘူး', 'Not passed yet', '아직 불합격'),
  first: L('ပထမအကြိမ် {score}', 'First {score}', '첫 점수 {score}'),
  best: L('အကောင်းဆုံး {score}', 'Best {score}', '최고 {score}'),
  questionCount: L('မေးခွန်း {count} ခု', '{count} questions', '문제 {count}개'),
  take: L('စာမေးပွဲ ဖြေရန်', 'Take the test', '시험 보기'),
  book: L('စာအုပ် PDF', 'Textbook PDF', '교재 PDF'),
  questions: L('ကိုယ့်မေးခွန်းများ', 'My questions', '내 질문'),
  noQuestions: L(
    'မေးထားတာ မရှိသေးပါဘူး။ သင်ခန်းစာစာမျက်နှာက “မေးခွန်းနဲ့ အဖြေ” မှာ မေးလို့ရပါတယ်။',
    'You have not asked anything yet. Ask under “Questions” on a lesson page.',
    '아직 질문이 없습니다. 강의 화면의 ‘질문’에서 물어볼 수 있습니다.',
  ),
  fresh: L('အဖြေအသစ်', 'New answer', '새 답변'),
  answered: L('ဖြေပြီးပါပြီ', 'Answered', '답변 완료'),
  waiting: L('အဖြေ စောင့်နေပါတယ်', 'Waiting for an answer', '답변 기다리는 중'),
  notes: L('လေ့လာမှု မှတ်စုများ', 'Study notes', '공부 노트'),
  noNotes: L(
    'မှတ်စု မရှိသေးပါဘူး။ သင်ခန်းစာကြည့်ရင်း ရေးထားတဲ့ မှတ်စုတွေက ဒီနေရာမှာ ပေါ်လာပါမယ်။',
    'You have no notes yet. Notes you write while watching a lesson appear here.',
    '아직 노트가 없습니다. 강의를 들으며 쓴 노트가 여기에 모입니다.',
  ),
  history: L('ဝယ်ယူမှု မှတ်တမ်း', 'Purchases', '구매 내역'),
  noHistory: L('ဝယ်ထားတာ မရှိသေးပါဘူး။', 'You have not bought anything yet.', '아직 구매한 강좌가 없습니다.'),
  test: L('စမ်းသပ်ငွေပေးချေမှု', 'Test payment', '시험 결제'),
  more: L('အားလုံး ကြည့်ရန်', 'See all', '전체 보기'),
  opening: L('ဖွင့်နေပါတယ်…', 'Loading…', '불러오는 중…'),
}

const PARTS = {
  overview: {
    href: '#/learn',
    icon: DashboardIcon,
    label: L('ဒက်ရှ်ဘုတ်', 'Dashboard', '대시보드'),
    title: L('ကိုယ့်ဒက်ရှ်ဘုတ်', 'My Dashboard', '내 대시보드'),
    intro: L('ရပ်ထားတဲ့နေရာကနေ ဆက်လေ့လာပြီး တိုးတက်မှုကို ကြည့်ပါ။', 'Go on from where you stopped and see your progress.', '멈춘 곳부터 이어서 듣고 진도를 확인하세요.'),
  },
  courses: {
    href: '#/learn/courses',
    icon: BookOpenIcon,
    label: TEXT.mine,
    title: TEXT.mine,
    intro: L('ဝယ်ထားတဲ့ သင်တန်းတွေနဲ့ ကြည့်လို့ရတဲ့ရက်ကို စစ်ကြည့်ပါ။', 'The courses you bought, and how long they stay open.', '구매한 강좌와 남은 수강 기간을 확인하세요.'),
  },
  quizzes: {
    href: '#/learn/quizzes',
    icon: QuizIcon,
    label: L('ဉာဏ်စမ်းနဲ့ စာမေးပွဲ', 'Quizzes and tests', '퀴즈와 시험'),
    title: L('ဉာဏ်စမ်းနဲ့ စာမေးပွဲ', 'Quizzes and tests', '퀴즈와 시험'),
    intro: L('သင်တန်းစာမေးပွဲနဲ့ သင်ခန်းစာဉာဏ်စမ်း ရမှတ်တွေပါ။', 'Your scores in the course tests and the lesson quizzes.', '강좌 시험과 강의 퀴즈의 점수입니다.'),
  },
  notes: {
    href: '#/learn/notes',
    icon: NotesIcon,
    label: L('မှတ်စုများ', 'Notes', '노트'),
    title: L('မှတ်စုများ', 'Notes', '노트'),
    intro: L('သင်ခန်းစာကြည့်ရင်း ရေးထားတဲ့ မှတ်စုတွေပါ။', 'What you wrote while watching the lessons.', '강의를 들으며 쓴 노트입니다.'),
  },
  questions: {
    href: '#/learn/questions',
    icon: QuestionIcon,
    label: L('မေးခွန်းများ', 'Questions', '질문'),
    title: TEXT.questions,
    intro: L('မေးထားတာတွေနဲ့ ရလာတဲ့ အဖြေတွေကို ကြည့်ပါ။', 'What you asked, and the answers you got.', '남긴 질문과 받은 답변을 확인하세요.'),
  },
  purchases: {
    href: '#/learn/purchases',
    icon: ReceiptIcon,
    label: TEXT.history,
    title: TEXT.history,
    intro: L('ဘယ်နေ့က ဘာဝယ်ထားလဲဆိုတာ ကြည့်လို့ရပါတယ်။', 'What you bought, and when.', '언제 무엇을 구매했는지 볼 수 있습니다.'),
  },
}
const MENU = Object.entries(PARTS).map(([id, { href, icon, label }]) => ({ id, href, icon, label }))
// The first page shows this many lines of each list. The list's own page shows the rest.
const SHORT = 3

const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`
const percent = (part, whole) => (whole ? Math.round((part / whole) * 100) : 0)

/** The student's own dashboard. Everything here comes from the courses they have. */
export function LearnPage({ route }) {
  const { t } = useLang()
  const { user } = useSession()
  const list = useApi('/learn')
  const tab = Object.hasOwn(PARTS, route.id ?? '') ? route.id : 'overview'
  const { title, intro } = PARTS[tab]
  const views = {
    overview: Overview,
    courses: Courses,
    quizzes: Scores,
    notes: Notes,
    questions: Questions,
    purchases: Purchases,
  }
  const View = views[tab]
  const fresh = list.data?.questions.filter((row) => row.fresh).length
  return (
    <div className="dashboard">
      <section className="dashboard__header">
        <div className="container">
          <h1 className="dashboard__title">{t(title)}</h1>
          <p className="dashboard__intro">{t(intro)}</p>
        </div>
      </section>
      <section className="dashboard__body">
        <div className="container dashboard__shell">
          <DashboardSidebar active={tab} name={user.name} role={TEXT.student} items={MENU.map((item) => (item.id === 'questions' ? { ...item, fresh } : item))} />
          <div className="dashboard__content">
            <Loaded from={list}>{(data) => <View data={data} />}</Loaded>
          </div>
        </div>
      </section>
    </div>
  )
}

function Overview({ data }) {
  const { t, n } = useLang()
  const { courses, recent, quizzes, notes, tests, questions, purchases } = data
  if (courses.length === 0) return <Courses data={data} />
  const last = courses
    .filter((course) => course.active && course.watchedAt && course.next)
    .sort((a, b) => b.watchedAt.localeCompare(a.watchedAt))[0]
  const sum = (rows, field) => rows.reduce((total, row) => total + row[field], 0)
  const stats = [
    [TEXT.courses, n(courses.filter((course) => course.active).length)],
    [TEXT.lessons, n(`${sum(courses, 'done')}/${sum(courses, 'lessons')}`)],
    [TEXT.taken, n(quizzes.length)],
    [TEXT.average, quizzes.length ? `${n(Math.round(quizzes.reduce((total, row) => total + percent(row.score, row.total), 0) / quizzes.length))}%` : '–'],
  ]
  return (
    <>
      {last && <Resume course={last} />}
      <dl className="dashboard__stats">
        {stats.map(([label, value]) => (
          <div key={label.en} className="dashboard__stat">
            <dt>{t(label)}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div className="dashboard__layout">
        <div className="dashboard__side">
          <Courses data={data} />
          <Questions data={{ questions: questions.slice(0, SHORT) }} more={questions.length > SHORT} />
          <Notes data={{ notes: notes.slice(0, SHORT) }} more={notes.length > SHORT} />
        </div>
        <div className="dashboard__side">
          <Recent rows={recent} />
          <Tests data={{ tests: tests.slice(0, SHORT) }} more={tests.length > SHORT} />
          <Quizzes data={{ quizzes: quizzes.slice(0, SHORT) }} more={quizzes.length > SHORT} />
          <Purchases data={{ purchases: purchases.slice(0, SHORT) }} more={purchases.length > SHORT} />
        </div>
      </div>
    </>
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

/** One box of the dashboard: a heading, its lines, or a sentence when there are none. */
function Panel({ title, empty, rows, more, children }) {
  const { t } = useLang()
  return (
    <section className="dashboard__panel">
      <h2>{t(title)}</h2>
      {rows.length === 0 ? <p>{t(empty)}</p> : <ul>{rows.map(children)}</ul>}
      {more && (
        <p className="dashboard__more">
          <a className="dashboard__next" href={more}>
            {t(TEXT.more)}
          </a>
        </p>
      )}
    </section>
  )
}

function Courses({ data: { courses, tests } }) {
  const { t } = useLang()
  const [category, setCategory] = useState(null)
  if (courses.length === 0) {
    return (
      <section className="dashboard__panel">
        <h2>{t(TEXT.mine)}</h2>
        <p className="empty">{t(TEXT.none)}</p>
        <div className="actions">
          <a className="button" href="#/courses">
            {t(TEXT.browse)}
          </a>
          <a className="button button--quiet" href="#/free">
            {t(TEXT.free)}
          </a>
        </div>
      </section>
    )
  }
  const categories = [...new Set(courses.map((course) => categoryOf(course.exam)))]
  return (
    <section className="dashboard__panel">
      <h2>{t(TEXT.mine)}</h2>
      {categories.length > 1 && (
        <div className="dashboard__filters" role="group" aria-label={t(TEXT.filter)}>
          {[null, ...categories].map((item) => (
            <button key={item ?? 'all'} type="button" className="dashboard__filter" aria-pressed={category === item} onClick={() => setCategory(item)}>
              {t(item ? (CATEGORY_NAMES[item] ?? item) : TEXT.all)}
            </button>
          ))}
        </div>
      )}
      <ul className="mine">
        {courses
          .filter((course) => !category || categoryOf(course.exam) === category)
          .map((course) => (
            <Mine key={course.slug} course={course} test={tests.some((test) => test.slug === course.slug && test.open)} />
          ))}
      </ul>
      <p className="dashboard__more">
        <a className="dashboard__next" href="#/courses">
          {t(TEXT.browse)}
        </a>
      </p>
    </section>
  )
}

function Mine({ course, test }) {
  const { t, n } = useLang()
  const { active, next, slug, done, lessons } = course
  const page = `#/courses/${slug}`
  const [label, href] = !active ? [course.onSale && TEXT.again, page] : next ? [course.watchedAt ? TEXT.resume : TEXT.start, `#/lesson/${next.id}`] : [TEXT.review, page]
  return (
    <li className={`dashboard__course ${active ? '' : 'mine__ended'}`}>
      <div className="dashboard__course-top">
        <div>
          <p className="dashboard__code">{[t(categoryName(course.exam)), t(course.teacher)].filter(Boolean).join(' · ')}</p>
          <h3>
            <a href={page}>{t(course.title)}</a>
          </h3>
          <p className="mine__time">{active ? timeLeft(course.endsAt, { t, n }) : t(SHARED.ended)}</p>
        </div>
        {label && (
          <a className={active && next ? 'btn btn-primary' : 'btn btn-secondary'} href={href} aria-label={`${t(label)}: ${t(course.title)}`}>
            {t(label)}
          </a>
        )}
      </div>
      <div className="dashboard__bar" aria-hidden="true">
        <span style={{ width: `${percent(done, lessons)}%` }} />
      </div>
      <div className="dashboard__course-meta">
        {next ? (
          <a className="dashboard__next" href={`#/lesson/${next.id}`}>
            {fill(t(TEXT.next), { lesson: t(next.title) })}
          </a>
        ) : (
          <span>{lessons > 0 && done === lessons && t(TEXT.finished)}</span>
        )}
        <span>{fill(t(TEXT.done), { done: n(done), total: n(lessons), percent: n(percent(done, lessons)) })}</span>
      </div>
      {(course.book || test) && (
        <div className="mine__tools">
          {course.book && (
            <a href={`/api/courses/${slug}/book`} aria-label={`${t(TEXT.book)}: ${t(course.title)}`}>
              <Icon name="book" size={18} />
              {t(TEXT.book)}
            </a>
          )}
          {test && (
            <a href={`#/test/${slug}`} aria-label={`${t(TEXT.take)}: ${t(course.title)}`}>
              <Icon name="pencil" size={18} />
              {t(TEXT.take)}
            </a>
          )}
        </div>
      )}
    </li>
  )
}

/** A lesson's name. It is a link while the lesson can be opened. */
function LessonName({ row }) {
  const { t } = useLang()
  return row.open ? <a href={`#/lesson/${row.id}`}>{t(row.title)}</a> : t(row.title)
}

function Recent({ rows }) {
  const { t, date } = useLang()
  return (
    <Panel title={TEXT.recent} empty={TEXT.noRecent} rows={rows}>
      {(row) => (
        <li key={row.id} className="dashboard__activity">
          <p>
            <LessonName row={row} />
          </p>
          <p className="dashboard__code">{[t(row.done ? TEXT.completed : TEXT.watching), date(row.at)].join(' · ')}</p>
        </li>
      )}
    </Panel>
  )
}

function Scores({ data }) {
  return (
    <div className="dashboard__side">
      <Tests data={data} />
      <Quizzes data={data} />
    </div>
  )
}

function Tests({ data: { tests }, more }) {
  const { t, n } = useLang()
  const score = (row) => n(`${row.score}/${row.total}`)
  const state = (row) => {
    if (row.started) return [TEXT.running, 'status--draft']
    if (row.count === 0) return [TEXT.untaken, '']
    return row.best.passed ? [TEXT.passed, 'status--approved'] : [TEXT.failed, 'status--draft']
  }
  return (
    <Panel title={TEXT.tests} empty={TEXT.noTests} rows={tests} more={more && PARTS.quizzes.href}>
      {(row) => {
        const [word, look] = state(row)
        const facts =
          row.count > 0
            ? [fill(t(TEXT.first), { score: score(row.first) }), fill(t(TEXT.best), { score: score(row.best) })]
            : [fill(t(TEXT.questionCount), { count: n(row.questions) }), row.minutes && fill(t(SHARED.minutes), { count: n(row.minutes) })]
        return (
          <li key={row.slug} className="dashboard__activity dashboard__line">
            <div>
              <p>{row.open ? <a href={`#/test/${row.slug}`}>{t(row.title)}</a> : t(row.title)}</p>
              <p className="dashboard__code">{facts.filter(Boolean).join(' · ')}</p>
            </div>
            <span className={`status ${look}`}>{t(word)}</span>
          </li>
        )
      }}
    </Panel>
  )
}

function Questions({ data: { questions }, more }) {
  const { t, date } = useLang()
  return (
    <Panel title={TEXT.questions} empty={TEXT.noQuestions} rows={questions} more={more && PARTS.questions.href}>
      {(row) => {
        const [word, look] = row.fresh ? [TEXT.fresh, 'status--rejected'] : row.answers > 0 ? [TEXT.answered, 'status--approved'] : [TEXT.waiting, 'status--draft']
        return (
          <li key={row.id} className="dashboard__note">
            <p>
              <span className={`status ${look}`}>{t(word)}</span>
            </p>
            <p className="dashboard__own">{row.lesson.open ? <a href={`#/lesson/${row.lesson.id}?part=questions`}>{row.text}</a> : row.text}</p>
            <p className="dashboard__code">{[t(row.lesson.course), t(row.lesson.title), date(row.at)].join(' · ')}</p>
          </li>
        )
      }}
    </Panel>
  )
}

function Quizzes({ data: { quizzes }, more }) {
  const { t, n, date } = useLang()
  return (
    <Panel title={TEXT.quizzes} empty={TEXT.noQuizzes} rows={quizzes} more={more && PARTS.quizzes.href}>
      {(row) => (
        <li key={row.id} className="dashboard__activity dashboard__line">
          <div>
            <p>
              <LessonName row={row} />
            </p>
            <p className="dashboard__code">{[t(row.course), date(row.at)].join(' · ')}</p>
          </div>
          <strong>{n(`${row.score}/${row.total}`)}</strong>
        </li>
      )}
    </Panel>
  )
}

function Notes({ data: { notes }, more }) {
  const { t, date } = useLang()
  return (
    <Panel title={TEXT.notes} empty={TEXT.noNotes} rows={notes} more={more && PARTS.notes.href}>
      {(row) => (
        <li key={row.id} className="dashboard__note">
          <h3>
            <LessonName row={row} />
          </h3>
          <p className="dashboard__own">{row.text}</p>
          <p className="dashboard__code">{[t(row.course), date(row.at)].join(' · ')}</p>
        </li>
      )}
    </Panel>
  )
}

function Purchases({ data: { purchases }, more }) {
  const { t, n, date } = useLang()
  return (
    <Panel title={TEXT.history} empty={TEXT.noHistory} rows={purchases} more={more && PARTS.purchases.href}>
      {(row) => (
        <li key={row.id} className="dashboard__activity dashboard__line">
          <div>
            <p>
              <a href={`#/courses/${row.slug}`}>{t(row.title)}</a>
            </p>
            <p className="dashboard__code">
              {[date(row.at), row.days && fill(t(SHARED.days), { count: n(row.days) }), row.method === 'test' && t(TEXT.test)].filter(Boolean).join(' · ')}
            </p>
          </div>
          {row.amount > 0 && <strong>{priceOf(row.amount, { t, n })}</strong>}
        </li>
      )}
    </Panel>
  )
}

/** #/sample-student: the site as a student who has the three sample courses. Works only where payments are tests. */
export function SampleStudentPage() {
  const { t } = useLang()
  const [error, setError] = useState(null)
  useEffect(() => {
    let current = true
    call('/sample-student', {})
      .then(() => refreshSession({ signedOut: 0 }))
      .then(
        () => current && window.location.replace('#/learn'),
        (problem) => current && setError(problem),
      )
    return () => {
      current = false
    }
  }, [])
  return (
    <div className="wrap page account">
      <h1>{t(PARTS.overview.title)}</h1>
      {error ? <ErrorNote error={error} /> : <p role="status">{t(TEXT.opening)}</p>}
    </div>
  )
}
