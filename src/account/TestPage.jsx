import { useEffect, useRef, useState } from 'react'
import { SHARED } from '../data/catalogue'
import Icon from '../study/Icons'
import { call, passing, useAction, useApi } from '../lib/account'
import { L, fill, useLang } from '../lib/lang'
import '../pages/catalogue.css'
import { ErrorNote, Loaded } from './Form'
import QuestionList from './QuestionList'

const TEXT = {
  test: L('သင်တန်းစာမေးပွဲ', 'Course test', '강좌 시험'),
  toCourse: L('သင်တန်း အသေးစိတ် ကြည့်ရန်', 'View the course', '강좌 자세히 보기'),
  questions: L('မေးခွန်း', 'Questions', '문제 수'),
  questionCount: L('{count} ခု', '{count}', '{count}개'),
  time: L('အချိန်', 'Time', '시험 시간'),
  pass: L('အောင်မှတ်', 'Pass mark', '합격 기준'),
  passAt: L('{count}% နဲ့ အထက်', '{count}% or more', '{count}% 이상'),
  before: L('မစခင် သိထားရန်', 'Before you start', '시작하기 전에'),
  rules: [
    L('စလိုက်တာနဲ့ အချိန်စမှတ်ပါမယ်။ ခဏရပ်ထားလို့ မရပါဘူး။', 'The timer starts as soon as you begin, and it can’t be paused.', '시작하면 시간이 바로 흐르며, 중간에 멈출 수 없습니다.'),
    L(
      'ဖြေထားတာတွေကို ချက်ချင်း သိမ်းပေးပါတယ်။ အင်တာနက် ပြတ်သွားရင် ပြန်ဝင်ပြီး ဆက်ဖြေလို့ရပါတယ်။',
      'Each answer is saved right away. If your connection drops, come back and carry on.',
      '답은 고르는 즉시 저장됩니다. 인터넷이 끊겨도 다시 접속해 이어서 풀 수 있습니다.',
    ),
    L(
      'အချိန်ပြည့်ရင် ဖြေထားသလောက်ကို အလိုအလျောက် အမှတ်ပေးပါမယ်။',
      'When time runs out, the answers you’ve given are marked automatically.',
      '시간이 끝나면 그때까지 고른 답으로 자동 채점됩니다.',
    ),
    L(
      'ပြီးရင် အဖြေမှန်နဲ့ ရှင်းလင်းချက် ကြည့်ပြီး ထပ်ဖြေလို့ရပါတယ်။ ပထမအကြိမ် ရမှတ်ကိုလည်း သိမ်းထားပါတယ်။',
      'Afterwards you’ll see the correct answers with explanations. You can take the test again, and your first score is kept too.',
      '시험이 끝나면 정답과 해설을 확인하고 다시 응시할 수 있습니다. 첫 점수도 함께 기록됩니다.',
    ),
  ],
  start: L('စာမေးပွဲ စရန်', 'Start the test', '시험 시작하기'),
  again: L('ထပ်ဖြေရန်', 'Take it again', '다시 응시하기'),
  resume: L('ဆက်ဖြေရန်', 'Continue the test', '이어서 풀기'),
  running: L('ဖြေနေဆဲ စာမေးပွဲ ရှိပါတယ်။ အချိန် ဆက်သွားနေပါတယ်။', 'Your test is still in progress and the timer is running.', '응시 중인 시험이 있습니다. 시간은 계속 흐르고 있습니다.'),
  wait: L('ခဏစောင့်ပါ…', 'Please wait…', '잠시만 기다리세요…'),
  left: L('ကျန်တဲ့အချိန်', 'Time left', '남은 시간'),
  oneMinute: L('တစ်မိနစ်ပဲ ကျန်ပါတော့တယ်။', 'One minute left.', '1분 남았습니다.'),
  answered: L('{total} ခုထဲက {count} ခု ဖြေပြီး', '{count} of {total} answered', '{total}문제 중 {count}문제 완료'),
  hand: L('အဖြေလွှာ အပ်ရန်', 'Submit', '제출하기'),
  unanswered: L('မဖြေရသေးတဲ့ မေးခွန်း {count} ခု ရှိပါတယ်။ ဒီအတိုင်း အပ်မလား။', '{count} {count|question|questions} not answered yet. Submit anyway?', '아직 풀지 않은 문제가 {count}개 있습니다. 그대로 제출할까요?'),
  goOn: L('ဆက်ဖြေမယ်', 'Keep going', '계속 풀기'),
  over: L('အချိန် ပြည့်ပါပြီ။ အမှတ်ပေးနေပါတယ်။', 'Time’s up. Your answers are being marked.', '시간이 끝났습니다. 채점하고 있습니다.'),
  result: L('စာမေးပွဲ ရလဒ်', 'Your result', '시험 결과'),
  passed: L('အောင်ပါတယ်', 'Passed', '합격'),
  failed: L('မအောင်သေးပါ', 'Not passed yet', '불합격'),
  first: L('ပထမအကြိမ် ရမှတ်', 'First score', '첫 점수'),
  best: L('အကောင်းဆုံး ရမှတ်', 'Best score', '최고 점수'),
  taken: L('ဖြေခဲ့တဲ့ အကြိမ်ရေ', 'Attempts', '응시 횟수'),
  times: L('{count} ကြိမ်', '{count}', '{count}회'),
  explained: L('အဖြေမှန်နဲ့ ရှင်းလင်းချက်', 'Answers and explanations', '정답과 해설'),
}

/** #/test/<course>: the rules, the test against the clock, and the marked paper. */
export default function TestPage({ route }) {
  const { t } = useLang()
  const page = useApi(`/courses/${route.id}/exam`)
  // Kept here: the marked paper stays readable when the course closed during the test.
  const [paper, setPaper] = useState(null)
  const course = page.error?.course
  return (
    <div className="wrap page test">
      {!page.data && (paper ? <Marked paper={paper} /> : <h1>{t(TEXT.test)}</h1>)}
      <Loaded from={page}>{(data) => <Test {...data} paper={paper} setPaper={setPaper} reload={page.reload} />}</Loaded>
      {!page.data && paper && <Explained paper={paper} />}
      {course && (
        <div className="actions">
          <a className="button" href={`#/courses/${course}`}>
            {t(TEXT.toCourse)}
          </a>
        </div>
      )}
    </div>
  )
}

const LATE = 17 // The server closes a test 15 seconds after its end.

function Test({ course, exam, open, results, paper, setPaper, reload }) {
  const { t } = useLang()
  const [attempt, setAttempt] = useState(null)
  const starting = useAction(async () => {
    const next = await call(`/courses/${course.slug}/exam`, {})
    setPaper(null)
    // The clock of this device may be wrong, so only the seconds that are left count.
    setAttempt({ ...next, until: Date.now() + next.seconds * 1000 })
  })
  // A test left running ends by itself. Without this the button "go on" would quietly start a new one.
  const waiting = !attempt && open ? open.seconds : null
  useEffect(() => {
    if (waiting === null) return
    const timer = setTimeout(reload, (waiting + LATE) * 1000)
    return () => clearTimeout(timer)
  }, [waiting, reload])
  const onMarked = (marked) => {
    setAttempt(null)
    setPaper(marked)
    reload()
  }
  if (attempt) return <Sheet key={attempt.id} attempt={attempt} title={exam.title} course={course} onMarked={onMarked} />
  return (
    <>
      <a className="text-link" href={`#/${course.owned ? 'learn/course' : 'courses'}/${course.slug}${course.owned ? '/quizzes' : ''}`}>
        <Icon name="back" size={18} />
        {t(course.title)}
      </a>
      {paper ? <Marked paper={paper} /> : <Intro exam={exam} open={open} />}
      <Results results={results} />
      <ErrorNote error={starting.error} />
      <button type="button" className="button" disabled={starting.busy} onClick={() => starting.run()}>
        {t(starting.busy ? TEXT.wait : open && !paper ? TEXT.resume : results.count > 0 || paper ? TEXT.again : TEXT.start)}
      </button>
      {paper && <Explained paper={paper} />}
    </>
  )
}

function Explained({ paper }) {
  const { t } = useLang()
  return (
    <section>
      <h2>{t(TEXT.explained)}</h2>
      <QuestionList questions={paper.questions} answers={paper.questions.map((item) => item.chosen)} marks={paper.questions} />
    </section>
  )
}

function Intro({ exam, open }) {
  const { t, n } = useLang()
  const facts = [
    [TEXT.questions, TEXT.questionCount, exam.questions],
    [TEXT.time, SHARED.minutes, exam.minutes],
    [TEXT.pass, TEXT.passAt, exam.passPercent],
  ]
  return (
    <>
      <h1>{t(TEXT.test)}</h1>
      <p className="lead">{exam.title}</p>
      <dl className="test__facts">
        {facts.map(([label, text, count]) => (
          <div key={label.en}>
            <dt>{t(label)}</dt>
            <dd>{fill(t(text), { count: n(count) })}</dd>
          </div>
        ))}
      </dl>
      {open ? (
        <p className="test__note">{t(TEXT.running)}</p>
      ) : (
        <>
          <h2>{t(TEXT.before)}</h2>
          <ul className="ticks">
            {TEXT.rules.map((rule) => (
              <li key={rule.en}>
                <Icon name="check" size={20} />
                {t(rule)}
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  )
}

function Results({ results: { count, first, best } }) {
  const { t, n, date } = useLang()
  if (count === 0) return null
  const score = (row) => `${n(`${row.score}/${row.total}`)} · ${t(row.passed ? TEXT.passed : TEXT.failed)}`
  return (
    <dl className="test__facts">
      <div>
        <dt>{t(TEXT.first)}</dt>
        <dd>
          {score(first)} <span className="small">{date(first.at)}</span>
        </dd>
      </div>
      <div>
        <dt>{t(TEXT.best)}</dt>
        <dd>{score(best)}</dd>
      </div>
      <div>
        <dt>{t(TEXT.taken)}</dt>
        <dd>{fill(t(TEXT.times), { count: n(count) })}</dd>
      </div>
    </dl>
  )
}

/** For the heading of a new view at the same address: starts at the top, and a screen reader reads it. */
function useTop() {
  const heading = useRef(null)
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    heading.current.focus({ preventScroll: true })
  }, [])
  return heading
}

function Marked({ paper }) {
  const { t, n } = useLang()
  const heading = useTop()
  return (
    <>
      <h1 ref={heading} tabIndex={-1}>
        {t(TEXT.result)}
      </h1>
      <p className={`test__score ${paper.passed ? 'test__score--passed' : ''}`}>
        <strong>{n(`${paper.score}/${paper.total}`)}</strong>
        <span>{t(paper.passed ? TEXT.passed : TEXT.failed)}</span>
      </p>
    </>
  )
}

const RETRY = 5000

/** Saves the newest answers, one request after another, so an older one can never arrive last. What failed is sent again. */
function useSaving(attemptId) {
  const [error, setError] = useState(null)
  const line = useRef({ busy: false, next: null, open: true })
  const save = async (answers) => {
    const waiting = line.current
    waiting.next = answers ?? waiting.next
    if (waiting.busy) return
    waiting.busy = true
    while (waiting.next) {
      const sending = waiting.next
      waiting.next = null
      try {
        await call(`/exam-attempts/${attemptId}/answers`, { answers: sending })
        setError(null)
      } catch (problem) {
        setError(problem)
        if (passing(problem)) waiting.next ??= sending
        break
      }
    }
    waiting.busy = false
    if (waiting.next && waiting.open) waiting.timer = setTimeout(() => again.current(), RETRY)
  }
  const again = useRef(null)
  useEffect(() => {
    again.current = () => {
      clearTimeout(line.current.timer)
      if (line.current.next) save()
    }
  })
  useEffect(() => {
    const waiting = line.current
    waiting.open = true
    const onOnline = () => again.current()
    window.addEventListener('online', onOnline)
    return () => {
      waiting.open = false
      clearTimeout(waiting.timer)
      window.removeEventListener('online', onOnline)
    }
  }, [])
  return { error, save }
}

function Sheet({ attempt, title, course, onMarked }) {
  const { t, n } = useLang()
  const [answers, setAnswers] = useState(attempt.answers)
  const [asking, setAsking] = useState(false)
  const [over, setOver] = useState(false)
  const heading = useTop()
  const saving = useSaving(attempt.id)
  const handing = useAction(async () => onMarked(await call(`/exam-attempts/${attempt.id}/submit`, { answers })))
  const missing = answers.filter((answer) => answer === null).length
  const answer = (next) => {
    setAnswers(next)
    setAsking(false)
    saving.save(next)
  }
  const onEnd = () => {
    setOver(true)
    handing.run()
  }
  return (
    <>
      <h1 ref={heading} tabIndex={-1}>
        {title}
      </h1>
      <p className="small">{t(course.title)}</p>
      <div className="test__bar">
        <Clock until={attempt.until} onEnd={onEnd} />
        <span>{fill(t(TEXT.answered), { count: n(answers.length - missing), total: n(answers.length) })}</span>
      </div>
      <QuestionList questions={attempt.questions} answers={answers} onAnswer={answer} disabled={over || handing.busy} />
      <ErrorNote error={handing.error ?? saving.error} />
      {over && !handing.error && <p role="status">{t(TEXT.over)}</p>}
      {asking ? (
        <div className="test__note" role="alert">
          <p>{fill(t(TEXT.unanswered), { count: n(missing) })}</p>
          <div className="actions">
            <button type="button" className="button" disabled={handing.busy} onClick={() => handing.run()}>
              {t(handing.busy ? TEXT.wait : TEXT.hand)}
            </button>
            <button type="button" className="button button--quiet" onClick={() => setAsking(false)}>
              {t(TEXT.goOn)}
            </button>
          </div>
        </div>
      ) : (
        <button type="button" className="button" disabled={handing.busy} onClick={() => (missing > 0 && !over ? setAsking(true) : handing.run())}>
          {t(handing.busy ? TEXT.wait : TEXT.hand)}
        </button>
      )}
    </>
  )
}

const LAST = 60 // The clock changes colour for the last minute.
const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
const leftUntil = (until) => Math.max(0, Math.ceil((until - Date.now()) / 1000))

function Clock({ until, onEnd }) {
  const { t, n } = useLang()
  const [left, setLeft] = useState(() => leftUntil(until))
  const end = useRef(onEnd)
  useEffect(() => {
    end.current = onEnd
  })
  useEffect(() => {
    const timer = setInterval(() => {
      const now = leftUntil(until)
      setLeft(now)
      if (now > 0) return
      clearInterval(timer)
      end.current()
    }, 500)
    return () => clearInterval(timer)
  }, [until])
  return (
    <>
      <span className={left <= LAST ? 'test__clock test__clock--last' : 'test__clock'} role="timer">
        <Icon name="clock" size={20} />
        {t(TEXT.left)} <strong>{n(clock(left))}</strong>
      </span>
      <span className="sr-only" role="status">
        {left <= LAST && t(TEXT.oneMinute)}
      </span>
    </>
  )
}
