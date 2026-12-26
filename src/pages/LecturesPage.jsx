import Icon from '../study/Icons'
import LectureCards from '../study/LectureCards'
import { L, useLang } from '../lib/lang'

const TEXT = {
  title: L('ဗီဒီယို သင်ခန်းစာများ', 'Video lessons', '영상 강의'),
  intro: L(
    'သင်ခန်းစာ ဗီဒီယိုတိုင်းမှာ အနှစ်ချုပ်၊ ဉာဏ်စမ်း၊ စာမေးပွဲနဲ့ စာအုပ် ပါပါတယ်။',
    'Every recorded lesson comes with a short report, a quiz, a test and a textbook.',
    '모든 영상 강의에 짧은 요약, 퀴즈, 시험, 교재가 함께 있습니다.',
  ),
  sample: L(
    'ဒါတွေက ဝန်ဆောင်မှုကို ပြဖို့ လုပ်ထားတဲ့ နမူနာ သင်ခန်းစာ ၃ ခုပါ။ ဆရာ A၊ B၊ C က တကယ့်လူတွေ မဟုတ်ပါဘူး။',
    'These three lessons are samples that show the service. Teachers A, B and C are not real people.',
    '서비스를 보여 주려고 만든 예시 강의 3개입니다. 선생님 A, B, C는 실제 인물이 아닙니다.',
  ),
  included: L('သင်ခန်းစာတိုင်းမှာ ပါတာတွေ', 'What comes with each lesson', '강의마다 함께 드리는 자료'),
  students: L('ကျောင်းသားများအတွက်', 'For students', '학생'),
  teachers: L('ဆရာများအတွက်', 'For teachers', '선생님'),
  how: L('ဆရာများနဲ့ ဘယ်လို လုပ်ဆောင်သလဲ', 'How we work with teachers', '선생님과 이렇게 진행합니다'),
}

const MATERIALS = [
  {
    icon: 'page',
    name: L('အနှစ်ချုပ် PDF', 'Short report PDF', '짧은 요약 PDF'),
    student: L('အဓိကအချက်တွေကို တစ်မျက်နှာတည်းမှာ ပြန်ကြည့်နိုင်ပါတယ်။', 'Review the key points on one page.', '핵심 내용을 한 장으로 복습합니다.'),
    teacher: L('အတန်းထဲမှာ ဝေပေးဖို့ သုံးနိုင်ပါတယ်။', 'Hand it out in class.', '수업 때 나눠 줍니다.'),
  },
  {
    icon: 'speech',
    name: L('ဉာဏ်စမ်း', 'Quiz', '퀴즈'),
    student: L('မေးခွန်း ၄ ခု ဖြေပြီး အဖြေမှန်ကို ချက်ချင်း သိရပါတယ်။', 'Answer 4 questions and see at once if you are right.', '4문제를 풀고 정답을 바로 확인합니다.'),
    teacher: L('အတန်းစချိန်မှာ နားလည်မှုကို မြန်မြန် စစ်နိုင်ပါတယ်။', 'Check quickly what the class understood.', '수업 전에 이해했는지 빠르게 확인합니다.'),
  },
  {
    icon: 'clock',
    name: L('စာမေးပွဲ', 'Test', '시험'),
    student: L('မေးခွန်း ၈ ခုကို ၈ မိနစ်အတွင်း ဖြေပြီး အမှတ်ကို ကြည့်ပါ။', 'Answer 8 questions in 8 minutes and get a score.', '8분 동안 8문제를 풀고 점수를 받습니다.'),
    teacher: L('အဖြေပါတဲ့ မေးခွန်းလွှာ PDF ကို ရပါတယ်။', 'Get the test paper as a PDF with answers.', '정답이 있는 시험지 PDF를 받습니다.'),
  },
  {
    icon: 'book',
    name: L('စာအုပ် PDF နှင့် ပုံနှိပ်ခြင်း', 'Textbook PDF and print', '교재 PDF와 인쇄'),
    student: L('ဖုန်းမှာ ဖတ်နိုင်သလို ပုံနှိပ်ပြီးလည်း လေ့ကျင့်နိုင်ပါတယ်။', 'Read it on a phone, or print it and write in it.', '휴대폰으로 읽거나 인쇄해서 직접 씁니다.'),
    teacher: L('အတန်းအတွက် ပုံနှိပ်ပြီး သုံးနိုင်ပါတယ်။', 'Print it for the class.', '수업용으로 인쇄해 씁니다.'),
  },
]

const STEPS = [
  {
    title: L('ဆရာကို ဆက်သွယ်ပါတယ်', 'We contact the teacher', '선생님께 연락합니다'),
    body: L('ဘာသာရပ်၊ အတွေ့အကြုံနဲ့ သင်ကြားပုံကို မေးမြန်းပါတယ်။', 'We ask about the subject, experience and way of teaching.', '과목, 경력, 수업 방식을 확인합니다.'),
  },
  {
    title: L('သင်ခန်းစာ ဗီဒီယိုကို ဝယ်ယူပါတယ်', 'We buy the recorded lessons', '강의 영상을 구매합니다'),
    body: L('ဈေးနှုန်းနဲ့ သုံးခွင့်ကို စာနဲ့ ရေးပြီး သဘောတူပါတယ်။', 'We agree the price and the right to use them in writing.', '가격과 사용 권리를 문서로 정합니다.'),
  },
  {
    title: L('သင်ထောက်ကူတွေ ပြုလုပ်ပါတယ်', 'We make the materials', '학습 자료를 만듭니다'),
    body: L('ဗီဒီယိုကို အခြေခံပြီး ဉာဏ်စမ်း၊ အနှစ်ချုပ်၊ စာမေးပွဲနဲ့ စာအုပ်ကို ရေးပါတယ်။', 'We write the quiz, short report, test and textbook from the video.', '영상을 바탕으로 퀴즈, 요약, 시험, 교재를 만듭니다.'),
  },
  {
    title: L('ကျောင်းသားနဲ့ ဆရာတွေ သုံးပါတယ်', 'Students and teachers use them', '학생과 선생님이 이용합니다'),
    body: L('ကျောင်းသားတွေက လေ့လာပြီး ဆရာတွေက အတန်းမှာ သုံးပါတယ်။', 'Students learn with them, and teachers use them in class.', '학생은 공부에, 선생님은 수업에 씁니다.'),
  },
]

export default function LecturesPage() {
  const { t, n } = useLang()
  return (
    <div className="wrap page lectures">
      <h1>{t(TEXT.title)}</h1>
      <p className="lead">{t(TEXT.intro)}</p>
      <LectureCards />
      <p className="small">{t(TEXT.sample)}</p>

      <h2>{t(TEXT.included)}</h2>
      <ul className="lectures__materials">
        {MATERIALS.map((item) => (
          <li key={item.name.en}>
            <h3>
              <Icon name={item.icon} size={22} />
              {t(item.name)}
            </h3>
            <dl>
              <dt>{t(TEXT.students)}</dt>
              <dd>{t(item.student)}</dd>
              <dt>{t(TEXT.teachers)}</dt>
              <dd>{t(item.teacher)}</dd>
            </dl>
          </li>
        ))}
      </ul>

      <h2>{t(TEXT.how)}</h2>
      <ol className="lectures__steps">
        {STEPS.map((step, index) => (
          <li key={step.title.en}>
            <b aria-hidden="true">{n(index + 1)}</b>
            <h3>{t(step.title)}</h3>
            <p>{t(step.body)}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}
