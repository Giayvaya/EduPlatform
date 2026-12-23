import { LESSON_MB_360P, findCourse } from '../data/courses'
import { LEVEL_TEST } from '../data/info'
import { L, useLang } from '../lib/lang'
import Icon from './Icons'

// Small pictures of the first lesson's materials. All of them are decoration:
// put them inside an element with aria-hidden.

const TITLE = findCourse('korean-basics').units[0].lessons[0].title
const TEXT = {
  caption: L('အောက်ဗျည်းကို အောက်ဆုံးတွင် ထည့်ပါ', 'A final consonant goes at the bottom', '받침은 맨 아래에'),
  core: L('ဗျည်းနှင့် သရကို ပေါင်းပြီး စာလုံးတစ်လုံး ဖြစ်လာသည်။', 'A consonant and a vowel join to make one block.', '자음과 모음이 만나 글자 하나가 됩니다.'),
  exercises: L('လေ့ကျင့်ခန်း', 'Exercises', '연습 문제'),
}
const POINTS = [
  L('ဗျည်းက အရင်လာသည်', 'The consonant comes first', '자음이 먼저 옵니다'),
  L('သရက ဒုတိယလိုက်သည်', 'The vowel follows', '모음이 뒤따릅니다'),
  L('အောက်ဗျည်း ထည့်နိုင်သည်', 'A final can be added', '받침을 붙일 수 있습니다'),
]

/** ㅎ + ㅏ + ㄴ = 한. Consonants are gold, vowels blue, finals coral. */
export function Equation({ parts, result }) {
  return (
    <span className="equation" lang="ko">
      {parts.map((letter, index) => (
        <span key={index} className="equation__part">
          {index > 0 && '+'}
          <b className={`jamo jamo--${kindOf(letter, index)}`}>{letter}</b>
        </span>
      ))}
      <span className="equation__part">
        =<b className={result ? 'jamo jamo--whole' : 'jamo jamo--empty'}>{result}</b>
      </span>
    </span>
  )
}

function kindOf(letter, index) {
  if (/[가-힣]/.test(letter)) return 'block'
  if (/[ㅏ-ㅣ]/.test(letter)) return 'vowel'
  return index === 0 ? 'initial' : 'final'
}

export function Player() {
  const { t } = useLang()
  return (
    <div className="player-art">
      <div className="player-art__board">
        <Equation parts={['ㅎ', 'ㅏ', 'ㄴ']} result="한" />
        <span className="player-art__caption">{t(TEXT.caption)}</span>
      </div>
      <div className="player-art__bar">
        <Icon name="play" size={18} />
        <span className="player-art__line" />
        <span>04:12 / 10:00</span>
        <span className="player-art__data">360p · {LESSON_MB_360P} MB</span>
      </div>
    </div>
  )
}

export function QuizCard() {
  const { t, n } = useLang()
  const [first] = LEVEL_TEST
  return (
    <div className="quiz-art">
      <span className="quiz-art__count">
        {n(1)} / {n(LEVEL_TEST.length)}
      </span>
      <strong>{t(first.q)}</strong>
      <div className="quiz-art__options" lang="ko">
        {first.options.map((option, index) => (
          <span key={option} className={index === first.answer ? 'is-picked' : undefined}>
            {option}
            {index === first.answer && <Icon name="check" size={18} />}
          </span>
        ))}
      </div>
    </div>
  )
}

export function Paper({ kind }) {
  const { t, n } = useLang()
  return (
    <div className={`paper paper--${kind}`}>
      <strong className="paper__title">{t(kind === 'workbook' ? TEXT.exercises : TITLE)}</strong>
      {kind === 'handout' && (
        <>
          <Equation parts={['ㄴ', 'ㅏ']} result="나" />
          <Equation parts={['ㄴ', 'ㅗ']} result="노" />
          <Equation parts={['하', 'ㄴ']} result="한" />
        </>
      )}
      {kind === 'workbook' && (
        <>
          <Equation parts={['ㄴ', 'ㅏ']} />
          <Equation parts={['ㅁ', 'ㅜ']} />
          <Equation parts={['ㅂ', 'ㅣ']} />
        </>
      )}
      {kind === 'summary' && (
        <>
          <span className="paper__core">{t(TEXT.core)}</span>
          {POINTS.map((point, index) => (
            <span key={point.en} className="paper__point">
              <b>{n(index + 1)}</b>
              {t(point)}
            </span>
          ))}
        </>
      )}
    </div>
  )
}
