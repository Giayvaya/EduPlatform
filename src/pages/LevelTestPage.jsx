import { useEffect, useRef, useState } from 'react'
import CourseCard from '../components/CourseCard'
import Icon from '../study/Icons'
import { SHARED } from '../data/catalogue'
import { LEVEL_TEST } from '../data/info'
import { useCourseList } from '../lib/courseList'
import { L, useLang } from '../lib/lang'

const TEXT = {
  title: L('ကိုရီးယားစာ အဆင့်စစ်ဆေးမှု', 'Korean level test', '한국어 레벨 테스트'),
  intro: L(
    'အဖြေတွေကို မသိမ်းထားပါဘူး။ မသေချာရင် “မသိပါ” ကို ရွေးပါ။',
    'Your answers aren’t saved. If you’re not sure, choose “I don’t know”.',
    '답은 저장되지 않습니다. 모르는 문제는 “모르겠어요”를 고르세요.',
  ),
  question: L('မေးခွန်း', 'Question', '문제'),
  unknown: L('မသိပါ', 'I don’t know', '모르겠어요'),
  score: L('မှန်တဲ့အဖြေ', 'Correct answers', '맞힌 문제'),
  suggest: L('စလေ့လာဖို့ သင့်တော်တဲ့ သင်တန်း', 'A good course to start with', '시작하기 좋은 강좌'),
  note: L(
    'ဒီရလဒ်က TOPIK အဆင့် မဟုတ်ပါဘူး။ သင်တန်းရွေးဖို့ အကြမ်းဖျင်း လမ်းညွှန်ပါပဲ။',
    'This isn’t an official TOPIK level. It’s only a rough guide to help you choose a course.',
    'TOPIK 급수가 아니라, 강좌를 고를 때 참고하는 간단한 결과입니다.',
  ),
  again: L('ပြန်ဖြေရန်', 'Try again', '다시 풀기'),
}

const PASS_BASICS = 6

export default function LevelTestPage() {
  const { t, n } = useLang()
  const [answers, setAnswers] = useState([])
  const list = useCourseList()
  // The pressed button is gone after each answer, so the keyboard and the screen reader go on at the new heading.
  const heading = useRef(null)
  const started = useRef(false)
  useEffect(() => {
    if (started.current) heading.current.focus()
    started.current = true
  }, [answers])
  const total = LEVEL_TEST.length
  const current = LEVEL_TEST[answers.length]

  if (!current) {
    const score = answers.filter((pick, i) => pick === LEVEL_TEST[i].answer).length
    const course = list.find(score >= PASS_BASICS ? 'topik-1' : 'korean-basics')
    return (
      <div className="wrap page quiz">
        <div className="result">
          <h1 ref={heading} tabIndex={-1}>
            {t(TEXT.score)}: {n(score)} / {n(total)}
          </h1>
          <p className="result__marks" aria-hidden="true">
            {LEVEL_TEST.map((item, i) => {
              const right = answers[i] === item.answer
              return (
                <span key={item.q.en} className={right ? undefined : 'is-wrong'}>
                  <Icon name={right ? 'check' : 'close'} size={18} />
                </span>
              )
            })}
          </p>
          <p className="lead">{t(TEXT.note)}</p>
        </div>
        <h2>{t(TEXT.suggest)}</h2>
        {course ? <CourseCard course={course} /> : <p role="status">{t(SHARED.loading)}</p>}
        <button type="button" className="button button--plain" onClick={() => setAnswers([])}>
          {t(TEXT.again)}
        </button>
      </div>
    )
  }

  const choose = (pick) => setAnswers((now) => [...now, pick])
  return (
    <div className="wrap page quiz">
      <h1>{t(TEXT.title)}</h1>
      <p className="lead">{t(TEXT.intro)}</p>
      <progress value={answers.length} max={total} aria-label={t(TEXT.question)} />
      <div>
        <p className="small">
          {t(TEXT.question)} {n(answers.length + 1)} / {n(total)}
        </p>
        <h2 ref={heading} tabIndex={-1}>
          {t(current.q)}
        </h2>
      </div>
      {/* The key resets focus and hover between questions. */}
      <div className="options" key={answers.length}>
        {current.options.map((option, i) => (
          <button key={option.en ?? option} type="button" onClick={() => choose(i)}>
            <b aria-hidden="true">{n(i + 1)}</b>
            {t(option)}
          </button>
        ))}
        <button type="button" className="options__unknown" onClick={() => choose(-1)}>
          {t(TEXT.unknown)}
        </button>
      </div>
    </div>
  )
}
