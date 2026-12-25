import TeacherList from '../study/TeacherList'
import { L, useLang } from '../lib/lang'

const TEXT = {
  title: L('ဆရာများ', 'Teachers', '선생님'),
  intro: L(
    'ဘွဲ့၊ စာမေးပွဲအမှတ်နဲ့ အတွေ့အကြုံကို စစ်ဆေးပြီး ဆရာကိုယ်တိုင် သဘောတူမှ ဖော်ပြပါမယ်။',
    'We will publish a teacher only after checking their degree, scores and experience, and with their consent.',
    '학위, 시험 점수, 경력을 확인하고 본인 동의를 받은 선생님만 공개합니다.',
  ),
}

export default function TeachersPage() {
  const { t } = useLang()
  return (
    <div className="wrap page">
      <h1>{t(TEXT.title)}</h1>
      <p className="lead">{t(TEXT.intro)}</p>
      <TeacherList />
    </div>
  )
}
