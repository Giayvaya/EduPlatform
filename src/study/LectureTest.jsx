import { useEffect, useState } from 'react'
import { L, fill, useLang } from '../lib/lang'
import Icon from './Icons'

const TEXT = {
  intro: L(
    'မေးခွန်း {count} ခုကို {minutes} မိနစ်အတွင်း ဖြေပါ။ {pass}% နဲ့အထက် ရရင် အောင်ပါတယ်။ အချိန်ပြည့်ရင် အလိုအလျောက် ပေးပို့ပါတယ်။',
    'Answer {count} questions in {minutes} minutes. You pass with {pass}% or more. When the time is up, your answers are handed in.',
    '{count}문제를 {minutes}분 안에 풉니다. {pass}% 이상이면 통과입니다. 시간이 끝나면 자동으로 제출됩니다.',
  ),
  start: L('စာမေးပွဲ စရန်', 'Start the test', '시험 시작'),
  left: L('ကျန်ချိန်', 'Time left', '남은 시간'),
  answered: L('{count} ခုထဲက {done} ခု ဖြေပြီး', '{done} of {count} answered', '{count}문제 중 {done}문제 답함'),
  submit: L('အဖြေ ပေးပို့ရန်', 'Hand in', '제출하기'),
  score: L('ရမှတ်', 'Score', '점수'),
  pass: L('အောင်ပါတယ်။ ကောင်းပါတယ်။', 'You passed. Well done.', '통과했습니다. 잘했습니다.'),
  fail: L('မအောင်သေးပါဘူး။ အနှစ်ချုပ်ကို ပြန်ဖတ်ပြီး ထပ်ဖြေကြည့်ပါ။', 'Not passed yet. Read the short report again, then try once more.', '아직 통과하지 못했습니다. 요약을 다시 읽고 도전해 보세요.'),
  yours: L('သင့်အဖြေ', 'Your answer', '내 답'),
  correct: L('အဖြေမှန်', 'Right answer', '정답'),
  empty: L('မဖြေထားပါ', 'No answer', '답하지 않음'),
  again: L('ပြန်ဖြေရန်', 'Take it again', '다시 풀기'),
}

const MINUTES = 8
const PASS = 70

const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

/** A timed test. All questions are on one page, and the answers are shown after handing in. */
export default function LectureTest({ questions, taught }) {
  const { t, n } = useLang()
  const [state, setState] = useState('ready')
  const [end, setEnd] = useState(0)
  const [left, setLeft] = useState(MINUTES * 60)
  const [answers, setAnswers] = useState({})
  const count = questions.length

  // The clock follows real time, also when the tab was asleep.
  useEffect(() => {
    if (state !== 'running') return
    const timer = setInterval(() => {
      const seconds = Math.max(0, Math.ceil((end - Date.now()) / 1000))
      setLeft(seconds)
      if (seconds === 0) setState('done')
    }, 500)
    return () => clearInterval(timer)
  }, [state, end])

  const start = () => {
    setAnswers({})
    setLeft(MINUTES * 60)
    setEnd(Date.now() + MINUTES * 60_000)
    setState('running')
  }
  const words = (option) => <span lang={typeof option === 'string' ? taught : undefined}>{t(option)}</span>

  if (state === 'ready') {
    return (
      <>
        <p className="lead">{fill(t(TEXT.intro), { count: n(count), minutes: n(MINUTES), pass: n(PASS) })}</p>
        <button type="button" className="button" onClick={start}>
          {t(TEXT.start)}
        </button>
      </>
    )
  }

  if (state === 'done') {
    const right = questions.filter((item, i) => answers[i] === item.answer).length
    const score = Math.round((right / count) * 100)
    return (
      <>
        <div className="result" role="status">
          <h3>
            {t(TEXT.score)}: {n(score)}% ({n(right)} / {n(count)})
          </h3>
          <p>{t(score >= PASS ? TEXT.pass : TEXT.fail)}</p>
          <button type="button" className="button" onClick={start}>
            {t(TEXT.again)}
          </button>
        </div>
        <ol className="lecture-test__review">
          {questions.map((item, i) => {
            const good = answers[i] === item.answer
            return (
              <li key={i} className={good ? 'is-right' : 'is-wrong'}>
                <Icon name={good ? 'check' : 'close'} size={20} />
                <div>
                  <h3>
                    {n(i + 1)}. {t(item.q)}
                  </h3>
                  {item.text && <p lang={taught}>{item.text}</p>}
                  <p>
                    {t(TEXT.yours)}: {answers[i] === undefined ? t(TEXT.empty) : words(item.options[answers[i]])}
                  </p>
                  {!good && (
                    <p>
                      <strong>{t(TEXT.correct)}: {words(item.options[item.answer])}</strong>
                    </p>
                  )}
                  <p className="small">{t(item.why)}</p>
                </div>
              </li>
            )
          })}
        </ol>
      </>
    )
  }

  return (
    <form
      className="lecture-test"
      onSubmit={(event) => {
        event.preventDefault()
        setState('done')
      }}
    >
      <p className="lecture-test__bar">
        <span role="timer">
          {t(TEXT.left)} <b>{n(clock(left))}</b>
        </span>
        <span>{fill(t(TEXT.answered), { count: n(count), done: n(Object.keys(answers).length) })}</span>
      </p>
      {questions.map((item, i) => (
        <fieldset key={i}>
          <legend>
            {n(i + 1)}. {t(item.q)}
          </legend>
          {item.text && <p className="lecture-quiz__text" lang={taught}>{item.text}</p>}
          {item.options.map((option, j) => (
            <label key={j}>
              <input type="radio" name={`question-${i}`} checked={answers[i] === j} onChange={() => setAnswers((now) => ({ ...now, [i]: j }))} />
              {words(option)}
            </label>
          ))}
        </fieldset>
      ))}
      <button type="submit" className="button">
        {t(TEXT.submit)}
      </button>
    </form>
  )
}
