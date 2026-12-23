import { L, useLang } from '../lib/lang'
import Icon from './Icons'
import { Paper, Player, QuizCard } from './LessonArt'

const TEXT = {
  title: L('ကြည့်ရုံဖြင့် မပြီးပါ။ နားလည်သည်အထိ လေ့လာနိုင်သည်။', 'Watching is only the start. Study until it stays.', '보는 데서 끝나지 않게. 내 것이 될 때까지.'),
  intro: L('သင်ခန်းစာတိုင်းအတွက် ဤငါးမျိုးကို ပြင်ဆင်ပေးရန် စီစဉ်ထားသည်။', 'We plan to prepare these five for every lesson.', '모든 강의에 이 다섯 가지를 함께 준비할 계획입니다.'),
}

const PARTS = [
  {
    id: 'video',
    name: L('ဗီဒီယို', 'Video', '영상'),
    body: L('၁၀ မိနစ်ခန့် သင်ခန်းစာတိုများ။ မြန်မာလို ရှင်းပြသည်။', 'Short lessons of about 10 minutes, explained in Burmese.', '10분 안팎의 짧은 강의를 미얀마어로 설명합니다.'),
    icon: 'play',
    art: <Player />,
  },
  {
    id: 'handout',
    name: L('သင်ခန်းစာ စာရွက်', 'Handout', '강의 자료'),
    body: L('ဗီဒီယိုနှင့် တွဲဖတ်ရန် PDF။ အင်တာနက်မရှိဘဲ ဖတ်နိုင်သည်။', 'A PDF to read with the video, even without internet.', '영상과 함께 보는 PDF입니다. 인터넷 없이도 읽을 수 있습니다.'),
    icon: 'page',
    art: <Paper kind="handout" />,
  },
  {
    id: 'workbook',
    name: L('လေ့ကျင့်ခန်းစာအုပ်', 'Workbook', '교재'),
    body: L('နမူနာ၊ လေ့ကျင့်ခန်းနှင့် အဖြေများ။', 'Worked examples, exercises and answers.', '예제와 연습 문제, 정답을 담습니다.'),
    icon: 'pencil',
    art: <Paper kind="workbook" />,
  },
  {
    id: 'quiz',
    name: L('ဉာဏ်စမ်း', 'Quiz', '퀴즈'),
    body: L('နားလည်မှု ရှိမရှိ ချက်ချင်း သိနိုင်သည်။', 'Find out at once what you have understood.', '이해했는지 바로 확인합니다.'),
    icon: 'check',
    art: <QuizCard />,
  },
  {
    id: 'summary',
    name: L('အနှစ်ချုပ်', 'Summary', '핵심 요약'),
    body: L('စာမေးပွဲမဝင်မီ နှစ်မိနစ်အတွင်း ပြန်ဖတ်ရန်။', 'Two minutes of revision before the exam.', '시험 직전 2분 만에 훑어봅니다.'),
    icon: 'star',
    art: <Paper kind="summary" />,
  },
]

export default function StudySet() {
  const { t } = useLang()
  return (
    <section className="wrap section" id="study-set">
      <div className="section__intro">
        <h2>{t(TEXT.title)}</h2>
        <p>{t(TEXT.intro)}</p>
      </div>
      <ul className="bento">
        {PARTS.map((part) => (
          <li key={part.id} className={`bento__tile bento__tile--${part.id}`}>
            <div>
              <h3 className="bento__name">
                <Icon name={part.icon} size={24} />
                {t(part.name)}
              </h3>
              <p>{t(part.body)}</p>
            </div>
            <div className="bento__art" aria-hidden="true">
              {part.art}
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
