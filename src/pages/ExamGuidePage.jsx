import { useEffect } from 'react'
import ExamArt from '../components/ExamArt'
import Icon from '../components/Icons'
import { CHECKED_ON, EXAM_GUIDES } from '../data/info'
import { L, useLang } from '../lib/lang'

const TEXT = {
  title: L('စာမေးပွဲလမ်းညွှန်', 'Exam guide', '시험 안내'),
  intro: L(
    'စာမေးပွဲစည်းမျဉ်းများ ပြောင်းလဲနိုင်ပါသည်။ စာရင်းမသွင်းမီ တရားဝင်ဝဘ်ဆိုက်တွင် ပြန်စစ်ပါ။',
    'Exam rules can change. Check the official site again before you register.',
    '시험 규정은 바뀔 수 있습니다. 접수 전에 공식 사이트에서 다시 확인하세요.',
  ),
  checked: L('နောက်ဆုံး စစ်ဆေးသည့်ရက်', 'Last checked', '마지막 확인일'),
  official: L('တရားဝင် ဝဘ်ဆိုက်', 'Official site', '공식 사이트'),
  courses: L('ဆက်စပ် သင်တန်းများ', 'Related courses', '관련 강좌'),
}

export default function ExamGuidePage({ route }) {
  const { t } = useLang()

  useEffect(() => {
    if (route.id) document.getElementById(`guide-${route.id}`)?.scrollIntoView()
  }, [route.id])

  return (
    <div className="wrap page">
      <h1>{t(TEXT.title)}</h1>
      <p className="lead">{t(TEXT.intro)}</p>
      <p className="small">
        {t(TEXT.checked)}: {CHECKED_ON}
      </p>
      {EXAM_GUIDES.map((guide) => (
        <section key={guide.id} id={`guide-${guide.id}`} className={`guide tone-${guide.exam}`}>
          <div>
            <h2>{guide.name}</h2>
            <p>{t(guide.about)}</p>
            <ExamArt exam={guide.exam} letter={guide.id === 'eps' ? '일' : undefined} />
          </div>
          <div>
            <ul className="facts">
              {guide.facts.map((fact) => (
                <li key={fact.en}>{t(fact)}</li>
              ))}
            </ul>
            <p className="guide__links">
              <a className="text-link" href={guide.link} target="_blank" rel="noreferrer">
                {t(TEXT.official)} <Icon name="external" size={16} />
              </a>
              <a className="text-link" href={`#/courses?exam=${guide.exam}`}>
                {t(TEXT.courses)} <Icon name="arrow" size={16} />
              </a>
            </p>
          </div>
        </section>
      ))}
    </div>
  )
}
