import { useState } from 'react'
import { L, useLang } from '../lib/lang'

const TEXT = {
  question: L('မေးခွန်း', 'Question', '문제'),
  right: L('မှန်ပါတယ်။', 'Correct.', '맞았습니다.'),
  wrong: L('မမှန်သေးပါဘူး။ အဖြေမှန်က', 'Not quite. The answer is', '아쉽습니다. 정답은'),
  next: L('နောက်မေးခွန်း', 'Next question', '다음 문제'),
  finish: L('ရလဒ် ကြည့်ရန်', 'See the result', '결과 보기'),
  score: L('မှန်ကန်မှု', 'Correct answers', '맞힌 문제'),
  again: L('ပြန်ဖြေရန်', 'Try again', '다시 풀기'),
}

/** One question at a time. The answer and the reason appear at once. `taught` is the language of plain strings. */
export default function LectureQuiz({ questions, taught }) {
  const { t, n } = useLang()
  const [answers, setAnswers] = useState([])
  const [step, setStep] = useState(0)
  const total = questions.length
  const item = questions[step]

  if (!item) {
    const score = answers.filter((pick, i) => pick === questions[i].answer).length
    return (
      <div className="result" role="status">
        <h3>
          {t(TEXT.score)}: {n(score)} / {n(total)}
        </h3>
        <button type="button" className="button" autoFocus onClick={() => { setAnswers([]); setStep(0) }}>
          {t(TEXT.again)}
        </button>
      </div>
    )
  }

  const pick = answers[step]
  const done = pick !== undefined
  const letter = 'ABCD'[item.answer]
  return (
    <div className="quiz lecture-quiz">
      <progress value={step + (done ? 1 : 0)} max={total} aria-label={t(TEXT.question)} />
      <p className="small">
        {t(TEXT.question)} {n(step + 1)} / {n(total)}
      </p>
      <h3>{t(item.q)}</h3>
      {item.text && <p className="lecture-quiz__text" lang={taught}>{item.text}</p>}
      <div className="options" key={step}>
        {item.options.map((option, i) => (
          <button
            key={i}
            type="button"
            disabled={done}
            className={done && i === item.answer ? 'is-right' : done && i === pick ? 'is-wrong' : undefined}
            onClick={() => setAnswers((now) => [...now, i])}
          >
            <b aria-hidden="true">{'ABCD'[i]}</b>
            <span lang={typeof option === 'string' ? taught : undefined}>{t(option)}</span>
          </button>
        ))}
      </div>
      <div className="lecture-quiz__why" role="status">
        {done && (
          <p>
            <strong>{pick === item.answer ? t(TEXT.right) : `${t(TEXT.wrong)} ${letter}.`}</strong> {t(item.why)}
          </p>
        )}
      </div>
      {done && (
        <button type="button" className="button" autoFocus onClick={() => setStep(step + 1)}>
          {t(step + 1 < total ? TEXT.next : TEXT.finish)}
        </button>
      )}
    </div>
  )
}
