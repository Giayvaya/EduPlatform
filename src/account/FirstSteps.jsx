import { useState } from 'react'
import { L, fill, useLang } from '../lib/lang'
import { load, save } from '../lib/storage'
import Icon from '../study/Icons'

const TEXT = {
  title: L('ဘာကစလုပ်ရမလဲ', 'What to do first', '이렇게 시작하세요'),
  count: L('အဆင့် {total} ခုထဲက {done} ခု ပြီးပါပြီ', '{done} of {total} steps done', '{total}단계 중 {done}단계 완료'),
  now: L('အခု လုပ်ရမှာ', 'Do this now', '지금 할 일'),
  done: L('ပြီးပါပြီ', 'done', '완료'),
  hide: L('လမ်းညွှန်ကို ပိတ်ရန်', 'Close this guide', '안내 닫기'),
}

const STEPS = [
  {
    id: 'buy',
    name: L('သင်တန်း ဝယ်ရန်', 'Buy a course', '강좌 구매'),
    body: L(
      'ဆရာနဲ့ သင်ရိုးကို ကြည့်ပြီး ကြိုက်တဲ့ သင်တန်းကို ဝယ်ပါ။ ဝယ်ပြီးတာနဲ့ ဗီဒီယို၊ ဉာဏ်စမ်းနဲ့ စာရွက်စာတမ်းတွေ ပွင့်ပါမယ်။',
      'Look at the teachers and their curriculum, then buy the course you like. Its videos, quizzes and materials open at once.',
      '선생님과 커리큘럼을 보고 마음에 드는 강좌를 구매하세요. 구매하면 영상, 퀴즈, 자료가 바로 열립니다.',
    ),
    go: L('သင်တန်း ရွေးရန်', 'Choose a course', '강좌 고르기'),
  },
  {
    id: 'watch',
    name: L('သင်ခန်းစာ ကြည့်ရန်', 'Watch a lesson', '강의 듣기'),
    body: L(
      'ပထမဆုံး သင်ခန်းစာကို ဖွင့်ကြည့်ပါ။ တစ်ဝက်မှာ ရပ်ထားရင် နောက်တစ်ခါ အဲဒီနေရာကနေ ဆက်ကြည့်လို့ရပါတယ်။',
      'Open the first lesson. If you stop half-way, you can go on from the same place next time.',
      '첫 강의를 열어 보세요. 중간에 멈춰도 다음에 그 자리부터 이어서 들을 수 있습니다.',
    ),
    go: L('သင်ခန်းစာ ဖွင့်ရန်', 'Open the lesson', '강의 열기'),
  },
  {
    id: 'quiz',
    name: L('ဉာဏ်စမ်း ဖြေရန်', 'Take a quiz', '퀴즈 풀기'),
    body: L(
      'သင်ခန်းစာကို နားလည်မလည် ဉာဏ်စမ်းနဲ့ စစ်ကြည့်ပါ။ အဖြေမှန်နဲ့ ရှင်းလင်းချက်ကိုလည်း ချက်ချင်း ကြည့်လို့ရပါတယ်။',
      'Check what you understood. The right answers and explanations show at once.',
      '강의를 이해했는지 퀴즈로 확인하세요. 정답과 해설이 바로 나옵니다.',
    ),
    go: L('ဉာဏ်စမ်း ဖြေရန်', 'Take the quiz', '퀴즈 풀기'),
  },
  {
    id: 'test',
    name: L('စာမေးပွဲ ဖြေရန်', 'Take the test', '강좌 시험'),
    body: L(
      'သင်တန်းပြီးရင် အချိန်ကန့်သတ်ထားတဲ့ စာမေးပွဲကို ဖြေပြီး ကိုယ့်အဆင့်ကို သိနိုင်ပါတယ်။',
      'After the lessons, take the timed test to see where you stand.',
      '강의를 마친 뒤 시간 제한이 있는 시험으로 실력을 확인하세요.',
    ),
    go: L('စာမေးပွဲ ကြည့်ရန်', 'Go to the test', '시험 보러 가기'),
  },
  {
    id: 'ask',
    name: L('မေးခွန်း မေးရန်', 'Ask a question', '질문하기'),
    body: L(
      'နားမလည်တာရှိရင် သင်ခန်းစာအောက်က မေးခွန်းနေရာမှာ မေးပါ။',
      'If something is not clear, ask it in the Q&A below the lesson.',
      '이해되지 않는 부분은 강의 아래 Q&A에서 물어보세요.',
    ),
    go: L('မေးခွန်း မေးရန်', 'Ask a question', '질문하러 가기'),
  },
]

const HIDDEN = 'miristudy-guide-hidden'

/** Where each step leads, and whether it is done. A step that this student's courses do not have is left out. */
function progressOf({ courses, quizzes, tests, questions }) {
  const open = courses.filter((course) => course.active)
  const lessons = open.flatMap((course) => course.list).filter((lesson) => lesson.open && lesson.ready)
  const lesson = open.find((course) => course.next)?.next ?? lessons[0]
  const quiz = lessons.find((item) => item.quiz)
  const test = tests.find((item) => item.open && item.questions > 0)
  return {
    buy: { done: courses.length > 0, href: '#/courses' },
    watch: { done: courses.some((course) => course.watchedAt), href: lesson && `#/lesson/${lesson.id}` },
    quiz: { done: quizzes.length > 0, href: quiz && `#/lesson/${quiz.id}?part=quiz` },
    test: { done: tests.some((item) => item.count > 0), href: test && `#/test/${test.slug}` },
    ask: { done: questions.length > 0, href: lesson && `#/lesson/${lesson.id}?part=questions` },
  }
}

/** What a new student does after signing in, one step after the other. It goes away when all is done, or when it is closed. */
export default function FirstSteps({ data, user }) {
  const { t, n } = useLang()
  const [hidden, setHidden] = useState(() => load(HIDDEN) === user.id)
  const progress = progressOf(data)
  const steps = STEPS.filter(({ id }) => data.courses.length === 0 || progress[id].done || progress[id].href)
  const current = steps.find(({ id }) => !progress[id].done)
  if (hidden || !current) return null
  const count = { done: n(steps.filter(({ id }) => progress[id].done).length), total: n(steps.length) }
  return (
    <section className="dashboard__panel first-steps" aria-labelledby="first-steps">
      <div className="first-steps__top">
        <h2 id="first-steps">{t(TEXT.title)}</h2>
        <span>{fill(t(TEXT.count), count)}</span>
      </div>
      <ol>
        {steps.map(({ id, name }, index) => (
          <li key={id} className={progress[id].done ? 'first-steps__done' : ''} aria-current={id === current.id ? 'step' : undefined}>
            <b aria-hidden="true">{progress[id].done ? <Icon name="check" size={18} /> : n(index + 1)}</b>
            <span>
              {t(name)}
              {progress[id].done && <span className="sr-only"> ({t(TEXT.done)})</span>}
            </span>
          </li>
        ))}
      </ol>
      <div className="first-steps__now">
        <p>
          <strong>
            {t(TEXT.now)} · {t(current.name)}
          </strong>
          {t(current.body)}
        </p>
        <a className="button" href={progress[current.id].href}>
          {t(current.go)}
          <Icon name="arrow" size={18} />
        </a>
      </div>
      <button
        type="button"
        className="text-link first-steps__hide"
        onClick={() => {
          save(HIDDEN, user.id)
          setHidden(true)
        }}
      >
        {t(TEXT.hide)}
      </button>
    </section>
  )
}
