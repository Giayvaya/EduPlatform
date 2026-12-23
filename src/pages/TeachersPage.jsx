import TeacherList from '../components/TeacherList'
import { L, useLang } from '../lib/lang'

const TEXT = {
  title: L('ဆရာများ', 'Teachers', '선생님'),
  intro: L(
    'ဘွဲ့၊ စာမေးပွဲအမှတ်နှင့် အတွေ့အကြုံကို စစ်ဆေးပြီး ဆရာ၏ သဘောတူညီချက်ရမှသာ ဖော်ပြပါမည်။',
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
