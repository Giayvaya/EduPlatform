/** The strokes of the name, letter by letter: [place, path]. The first four are "Miri", the rest is "Study". */
const LETTERS = [
  [5.5, 'M0 100V30L28 74L56 30V100'],
  [87.5, 'M0 52V100'],
  [113.5, 'M0 52V100M0 76Q0 52 21 52'],
  [155.5, 'M0 52V100'],
  [181.5, 'M40 41C36 33 29 29 21 29C10 29 2 36 2 46C2 57 11 61 22 64C34 67 42 71 42 82C42 93 33 100 21 100C11 100 4 96 0 87'],
  [250.5, 'M8 34V84Q8 100 24 100M-3 52H23'],
  [295.5, 'M0 52V81A19 19 0 0 0 38 81V52M38 81V100'],
  [359.5, 'M48 76A24 24 0 1 1 0 76A24 24 0 1 1 48 76M48 26V100'],
  [433.5, 'M0 52V79A19 19 0 0 0 38 79V52M38 79V103A19 19 0 0 1 3 111'],
]
const DOTS = [87.5, 155.5]

/** The MiriStudy logo: an open book that is also a person, and the name. `inverted` is for a dark background. */
export default function Logo({ height = 32, inverted = false }) {
  const first = inverted ? 'var(--color-white)' : 'var(--color-navy)'
  const second = inverted ? 'var(--color-teal-light)' : 'var(--color-teal)'
  return (
    <svg className="logo" height={height} viewBox="8 6 487 108" role="img" aria-label="MiriStudy">
      <g strokeWidth="4" strokeLinejoin="round">
        <path d="M14 38C34 38 49 48 56 64V106C48 93 34 88 14 88Z" fill={first} stroke={first} />
        <path d="M106 38C86 38 71 48 64 64V106C72 93 86 88 106 88Z" fill={second} stroke={second} />
      </g>
      <circle cx="60" cy="26" r="14" fill="var(--color-gold)" />
      <g transform="translate(140 12.6) scale(0.74)" fill="none" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round">
        {LETTERS.map(([x, path], index) => (
          <path key={x} transform={`translate(${x} 0)`} d={path} stroke={index < 4 ? first : second} />
        ))}
        {DOTS.map((x) => (
          <circle key={x} cx={x} cy="32" r="7.04" fill={first} />
        ))}
      </g>
    </svg>
  )
}
