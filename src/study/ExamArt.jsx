/** A line drawing for each exam. `letter` is the Korean letter on the practice paper. */
export default function ExamArt({ exam, letter = '한' }) {
  return (
    <svg className="exam-art" viewBox={exam === 'korean' ? '32 6 108 108' : '0 0 160 120'} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {exam === 'korean' && (
        <>
          <rect x="34" y="8" width="104" height="104" rx="10" />
          <path d="M86 14V106M40 60H132" strokeDasharray="5 7" strokeWidth="1.5" opacity=".6" />
          <text x="86" y="87" textAnchor="middle" fontSize="76" fontWeight="700" fill="currentColor" stroke="none" lang="ko">
            {letter}
          </text>
        </>
      )}
      {exam === 'ielts' && (
        <>
          <path d="M20 48V72M34 34V86M48 52V68M62 22V98M76 40V80" strokeWidth="6" />
          <path d="M90 30V90" className="exam-art__accent" strokeWidth="6" />
          <path d="M104 46V74M118 26V94M132 44V76M146 54V66" strokeWidth="6" opacity=".55" />
        </>
      )}
      {exam === 'ged' && (
        <>
          <path d="M22 98H148M46 112V10" />
          <path d="M22 76H148M22 54H148M22 32H148M72 104V12M98 104V12M124 104V12" strokeWidth="1" opacity=".4" />
          <path d="M54 16C66 98 118 98 130 16" strokeWidth="4" />
          <circle cx="92" cy="77.5" r="6" className="exam-art__dot" />
        </>
      )}
      {exam === 'igcse' && (
        <>
          <path d="M22 100H140V20Z" strokeWidth="4" />
          <path d="M126 100V86H140" />
          <path d="M56 100A34 34 0 0 0 50 81" className="exam-art__accent" strokeWidth="4" />
          <path d="M81 94V106M134 60H146" strokeWidth="2" opacity=".6" />
        </>
      )}
    </svg>
  )
}
