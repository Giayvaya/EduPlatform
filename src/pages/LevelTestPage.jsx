import { useState } from 'react'
import CourseCard from '../components/CourseCard'
import { findCourse } from '../data/courses'
import { LEVEL_TEST } from '../data/info'
import { L, useLang } from '../lib/lang'

const TEXT = {
  title: L('ကိုရီးယားစာ အဆင့်စစ်ခြင်း', 'Korean level check', '한국어 수준 확인'),
  intro: L(
    'အဖြေများကို မသိမ်းဆည်းပါ။ မ\u2060သေချာလျှင် “မသိပါ” ကို ရွေးပါ။',
    'Your answers are not saved. Choose “I don’t know” if you are unsure.',
    '답은 저장되지 않습니다. 모르면 "모르겠어요"를 고르세요.',
  ),
  question: L('မေးခွန်း', 'Question', '문제'),
  unknown: L('မသိပါ', 'I don’t know', '모르겠어요'),
  score: L('မှန်ကန်မှု', 'Correct answers', '맞힌 문제'),
  suggest: L('စတင်ရန် သင့်တော်သော သင်တန်း', 'A good place to start', '추천 시작 강좌'),
  note: L(
    'ဤရလဒ်သည် TOPIK အဆင့် မဟုတ်ပါ။ သင်တန်းရွေးရန် အကြမ်းဖျင်း လမ်းညွှန်သာ ဖြစ်ပါသည်။',
    'This is not a TOPIK level. It is only a rough guide for choosing a course.',
    'TOPIK 급수가 아니며 강좌를 고르기 위한 간단한 안내입니다.',
  ),
  again: L('ပြန်ဖြေရန်', 'Try again', '다시 풀기'),
}

const PASS_BASICS = 6

export default function LevelTestPage() {
  const { t, n } = useLang()
  const [answers, setAnswers] = useState([])
  const total = LEVEL_TEST.length
  const current = LEVEL_TEST[answers.length]

  if (!current) {
    const score = answers.filter((pick, i) => pick === LEVEL_TEST[i].answer).length
    const course = findCourse(score >= PASS_BASICS ? 'topik-1' : 'korean-basics')
    return (
      <div className="wrap page quiz">
        <h1>
          {t(TEXT.score)}: {n(score)} / {n(total)}
        </h1>
        <p className="lead">{t(TEXT.note)}</p>
        <h2>{t(TEXT.suggest)}</h2>
        <CourseCard course={course} />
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
      <div aria-live="polite">
        <p className="small">
          {t(TEXT.question)} {n(answers.length + 1)} / {n(total)}
        </p>
        <h2>{t(current.q)}</h2>
      </div>
      {/* The key resets focus and hover between questions. */}
      <div className="options" key={answers.length}>
        {current.options.map((option, i) => (
          <button key={option.en ?? option} type="button" onClick={() => choose(i)}>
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
