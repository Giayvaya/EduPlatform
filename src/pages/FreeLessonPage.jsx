import { Equation } from '../study/LessonArt'
import SyllableBuilder from '../study/SyllableBuilder'
import { L, useLang } from '../lib/lang'

const TEXT = {
  title: L('ဟန်ဂူးလ် စာလုံးတည်ဆောက်ပုံ', 'How Hangul syllables are built', '한글 글자가 만들어지는 방법'),
  intro: L(
    'ဗီဒီယို ပြင်ဆင်နေတုန်းပါ။ ဒီစာသင်ခန်းစာကိုတော့ အကောင့်မလိုဘဲ အခုပဲ လေ့လာလို့ရပါတယ်။',
    'The video is in preparation. You can study this written lesson now, with no account.',
    '영상은 준비 중입니다. 지금은 이 글 강의를 가입 없이 볼 수 있습니다.',
  ),
  next: L('အဆင့်စစ်မေးခွန်း ၁၀ ခု ဖြေရန်', 'Take the 10-question level check', '수준 확인 10문제 풀기'),
}

const STEPS = [
  {
    title: L('စာလုံးတစ်လုံးက အသံတစ်သံ', 'One block is one syllable', '글자 하나가 소리 하나'),
    body: L(
      'ကိုရီးယားစာလုံးတစ်လုံးမှာ ဗျည်းတစ်ခုနဲ့ သရတစ်ခု အနည်းဆုံး ပါပါတယ်။',
      'Every Korean block has at least one consonant and one vowel.',
      '한글 한 글자에는 자음과 모음이 적어도 하나씩 들어갑니다.',
    ),
    parts: ['ㄴ', 'ㅏ', '나'],
  },
  {
    title: L('သရရဲ့ ပုံစံက နေရာကို ဆုံးဖြတ်ပေးတယ်', 'The vowel decides the layout', '모음 모양이 자리를 정합니다'),
    body: L(
      'ㅏ နဲ့ ㅣ ကို ဗျည်းရဲ့ ညာဘက်မှာ ရေးပါတယ်။ ㅗ နဲ့ ㅜ ကို ဗျည်းအောက်မှာ ရေးပါတယ်။',
      'Write ㅏ and ㅣ to the right of the consonant. Write ㅗ and ㅜ below it.',
      'ㅏ와 ㅣ는 자음 오른쪽에, ㅗ와 ㅜ는 자음 아래에 씁니다.',
    ),
    parts: ['ㄴ', 'ㅗ', '노'],
  },
  {
    title: L('အောက်ဗျည်းကို အောက်ဆုံးမှာ ထည့်ပါ', 'A final consonant goes at the bottom', '받침은 맨 아래에'),
    body: L(
      'မြန်မာစာက အသတ်လိုပဲ အသံကို ပိတ်ပေးပါတယ်။ ကိုရီးယားလို 받침 လို့ ခေါ်ပါတယ်။',
      'It closes the sound, much like asat in Burmese. In Korean it is called 받침.',
      '미얀마어의 아땃(အသတ်)처럼 소리를 닫아 줍니다. 받침이라고 합니다.',
    ),
    parts: ['하', 'ㄴ', '한'],
  },
]

export default function FreeLessonPage() {
  const { t } = useLang()
  return (
    <div className="wrap page">
      <h1>{t(TEXT.title)}</h1>
      <p className="lead">{t(TEXT.intro)}</p>
      <div className="lesson">
        <ol className="steps">
          {STEPS.map((step) => (
            <li key={step.title.en}>
              <h2>{t(step.title)}</h2>
              <p>{t(step.body)}</p>
              <Equation parts={step.parts.slice(0, 2)} result={step.parts[2]} />
            </li>
          ))}
        </ol>
        <div className="lesson__side">
          <SyllableBuilder />
          <a className="button" href="#/level-test">
            {t(TEXT.next)}
          </a>
        </div>
      </div>
    </div>
  )
}
