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
