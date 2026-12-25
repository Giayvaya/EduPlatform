import { useState } from 'react'
import PlanCard from '../study/PlanCard'
import { COURSES, EXAMS, LEVELS, findExam } from '../data/courses'
import { L, useLang } from '../lib/lang'

const TEXT = {
  title: L('ဖွင့်ဖို့ စီစဉ်ထားတဲ့ သင်တန်းများ', 'Course plans', '개설 예정 강좌'),
  intro: L(
    'သင်တန်းအားလုံး ပြင်ဆင်နေတုန်းဖြစ်ပြီး မရောင်းသေးပါဘူး။',
    'All courses are in preparation and not on sale yet.',
    '모두 준비 중이며 아직 판매하지 않습니다.',
  ),
  exam: L('စာမေးပွဲ', 'Exam', '시험'),
  level: L('အဆင့်', 'Level', '수준'),
  all: L('အားလုံး', 'All', '전체'),
  found: L('သင်တန်း', 'courses', '개 강좌'),
  empty: L(
    'ဒီရွေးချယ်မှုနဲ့ ကိုက်ညီတဲ့ သင်တန်း မရှိသေးပါဘူး။ အဆင့်ကို “အားလုံး” ပြောင်းကြည့်ပါ။',
    'No course matches yet. Try setting the level to “All”.',
    '맞는 강좌가 아직 없습니다. 수준을 "전체"로 바꿔 보세요.',
  ),
}

export default function PlansPage({ route }) {
  const { t, n } = useLang()
  const [level, setLevel] = useState('')
  const exam = findExam(route.query.get('exam'))?.id ?? ''
  const shown = COURSES.filter(
    (course) =>
      (!exam || course.exam === exam) && (!level || course.level === level),
  )

  return (
    <div className="wrap page">
      <h1>{t(TEXT.title)}</h1>
      <p className="lead">{t(TEXT.intro)}</p>

      <div className="filters">
        <nav aria-label={t(TEXT.exam)} className="chips">
          {[{ id: '', name: TEXT.all }, ...EXAMS].map((item) => (
            <a
              key={item.id}
              href={item.id ? `#/plans?exam=${item.id}` : '#/plans'}
              aria-current={exam === item.id ? 'true' : undefined}
            >
              {t(item.name)}
            </a>
          ))}
        </nav>
        <label className="field">
          {t(TEXT.level)}
          <select value={level} onChange={(event) => setLevel(event.target.value)}>
            <option value="">{t(TEXT.all)}</option>
            {LEVELS.map((item) => (
              <option key={item.id} value={item.id}>
                {t(item.name)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <p className="small" role="status">
        {n(shown.length)} {t(TEXT.found)}
      </p>
      {shown.length > 0 ? (
        <div className="card-grid">
          {shown.map((course) => (
            <PlanCard key={course.slug} course={course} />
          ))}
        </div>
      ) : (
        <p className="empty">{t(TEXT.empty)}</p>
      )}
    </div>
  )
}
