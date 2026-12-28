import { useApi, useSession } from '../lib/account'
import { L, useLang } from '../lib/lang'
import Icon from '../study/Icons'
import { Loaded } from './Form'
import { QuestionDesk } from './Questions'

const TEXT = {
  title: L('ဆရာများအတွက်', 'For teachers', '선생님 공간'),
  nothing: L(
    'အခုလောလောဆယ် ဖွင့်ထားတာ မရှိသေးပါဘူး။ သင်ထောက်ကူစာရွက်တွေ လိုချင်ရင် ဒါမှမဟုတ် မေးခွန်းတွေ ဖြေချင်ရင် MiriStudy ကို ဆက်သွယ်ပါ။',
    'Nothing is open for you yet. Ask MiriStudy if you want the materials or want to answer questions.',
    '아직 열린 기능이 없습니다. 자료가 필요하거나 질문에 답하고 싶으면 MiriStudy에 문의하세요.',
  ),
  questions: L('ကျောင်းသားတွေရဲ့ မေးခွန်းများ', "Students' questions", '학생 질문'),
  materials: L('သင်ကြားရေး သင်ထောက်ကူစာရွက်များ', 'Teaching materials', '수업 자료'),
  rule: L(
    'အဖြေတွေပါ ပါတဲ့ ဆရာများအတွက် PDF ပါ။ စာမျက်နှာတိုင်းရဲ့ အောက်ခြေမှာ ကိုယ့်နာမည်နဲ့ ရက်စွဲ ပါပါတယ်။ တခြားသူကို မပေးပါနဲ့။',
    'These PDFs are for teachers and include the answers. Your name and the date are at the bottom of every page. Please don’t share them.',
    '정답이 포함된 선생님용 PDF입니다. 모든 쪽 아래에 이름과 날짜가 표시됩니다. 다른 사람과 공유하지 마세요.',
  ),
  none: L('သင်ထောက်ကူစာရွက် မရှိသေးပါဘူး။', 'There are no materials yet.', '아직 자료가 없습니다.'),
  kinds: {
    book: L('စာအုပ်', 'Textbook', '교재'),
    summary: L('အနှစ်ချုပ်', 'Summaries', '핵심 요약'),
    quiz: L('ဉာဏ်စမ်းနဲ့ အဖြေ', 'Quizzes with answers', '퀴즈와 정답'),
    exam: L('စာမေးပွဲနဲ့ အဖြေ', 'Test with answers', '시험과 정답'),
  },
}

/** What staff have opened for this teacher: answering questions, printed materials, both or neither. */
export default function StudioPage() {
  const { t } = useLang()
  const { may } = useSession()
  return (
    <div className="wrap page">
      <h1>{t(TEXT.title)}</h1>
      {!may.answers && !may.materials && <p className="empty">{t(TEXT.nothing)}</p>}
      {may.answers && (
        <section>
          <h2>{t(TEXT.questions)}</h2>
          <QuestionDesk />
        </section>
      )}
      {may.materials && <Materials />}
    </div>
  )
}

function Materials() {
  const { t } = useLang()
  const list = useApi('/library')
  return (
    <section>
      <h2>{t(TEXT.materials)}</h2>
      <p>{t(TEXT.rule)}</p>
      <Loaded from={list}>
        {({ courses }) =>
          courses.length === 0 ? (
            <p className="empty">{t(TEXT.none)}</p>
          ) : (
            <ul className="library">
              {courses.map((course) => (
                <li key={course.slug}>
                  <h3>{t(course.title)}</h3>
                  <p className="small">{t(course.teacher)}</p>
                  <div className="actions">
                    {course.kinds.map((kind) => (
                      <a
                        key={kind}
                        className="button button--quiet"
                        href={`/api/library/${course.slug}/${kind}`}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`${t(course.title)}: ${t(TEXT.kinds[kind])}`}
                      >
                        <Icon name="page" size={18} />
                        {t(TEXT.kinds[kind])}
                      </a>
                    ))}
                  </div>
                  {course.kinds.length === 0 && <p>{t(TEXT.none)}</p>}
                </li>
              ))}
            </ul>
          )
        }
      </Loaded>
    </section>
  )
}
