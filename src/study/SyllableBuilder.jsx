import { useState } from 'react'
import { L, useLang } from '../lib/lang'

// `index` is the letter's position in the Unicode Hangul syllable formula.
// `my` is only a rough Burmese guide to the sound.
const INITIALS = [
  { char: 'ㅎ', index: 18, roman: 'h', my: 'ဟ' },
  { char: 'ㄱ', index: 0, roman: 'g', my: 'ဂ' },
  { char: 'ㄴ', index: 2, roman: 'n', my: 'န' },
  { char: 'ㅁ', index: 6, roman: 'm', my: 'မ' },
  { char: 'ㅂ', index: 7, roman: 'b', my: 'ဘ' },
]
const VOWELS = [
  { char: 'ㅏ', index: 0, roman: 'a', my: 'အာ' },
  { char: 'ㅗ', index: 8, roman: 'o', my: 'အို' },
  { char: 'ㅜ', index: 13, roman: 'u', my: 'အူ' },
  { char: 'ㅣ', index: 20, roman: 'i', my: 'အီ' },
]
const FINALS = [
  { char: 'ㄴ', index: 4, roman: 'n', my: 'န်' },
  { char: 'ㅁ', index: 16, roman: 'm', my: 'မ်' },
  { char: '–', index: 0, roman: '', my: '' },
]

const TEXT = {
  title: L('စာလုံးတစ်လုံး ဆောက်ကြည့်ပါ', 'Build a syllable', '글자를 만들어 보세요'),
  initial: L('ဗျည်း', 'Consonant', '자음'),
  vowel: L('သရ', 'Vowel', '모음'),
  final: L('အောက်ဗျည်း', 'Final', '받침'),
  none: L('မပါ', 'None', '없음'),
}

function Row({ part, label, items, value, onPick }) {
  const { t } = useLang()
  return (
    <div className={`builder__row builder__row--${part}`} role="group" aria-label={t(label)}>
      <span className="builder__label">{t(label)}</span>
      <div className="builder__keys">
        {items.map((item, position) => (
          <button
            key={item.char}
            type="button"
            aria-pressed={value === position}
            onClick={() => onPick(position)}
          >
            {item.roman ? (
              <>
                <span lang="ko">{item.char}</span>
                <small>{item.my}</small>
              </>
            ) : (
              <small>{t(TEXT.none)}</small>
            )}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function SyllableBuilder() {
  const { t } = useLang()
  const [picked, setPicked] = useState([0, 0, 0])
  const [initial, vowel, final] = [
    INITIALS[picked[0]],
    VOWELS[picked[1]],
    FINALS[picked[2]],
  ]
  const syllable = String.fromCharCode(
    0xac00 + (initial.index * 21 + vowel.index) * 28 + final.index,
  )
  const pick = (slot) => (position) =>
    setPicked((now) => now.map((old, i) => (i === slot ? position : old)))

  return (
    <section className="builder" aria-label={t(TEXT.title)}>
      <h2 className="builder__title">{t(TEXT.title)}</h2>
      <p className="builder__result" aria-live="polite">
        <span className="builder__syllable" lang="ko">
          {syllable}
        </span>
        <span className="builder__roman">
          {initial.roman}
          {vowel.roman}
          {final.roman}
        </span>
      </p>
      <Row part="initial" label={TEXT.initial} items={INITIALS} value={picked[0]} onPick={pick(0)} />
      <Row part="vowel" label={TEXT.vowel} items={VOWELS} value={picked[1]} onPick={pick(1)} />
      <Row part="final" label={TEXT.final} items={FINALS} value={picked[2]} onPick={pick(2)} />
    </section>
  )
}
