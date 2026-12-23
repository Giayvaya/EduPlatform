import SyllableBuilder from '../components/SyllableBuilder'
import { L, useLang } from '../lib/lang'

const TEXT = {
  title: L('ဟန်ဂူးလ် စာလုံးတည်ဆောက်ပုံ', 'How Hangul syllables are built', '한글 글자가 만들어지는 방법'),
  intro: L(
    'ဗီဒီယို ပြင်ဆင်ဆဲ ဖြစ်ပါသည်။ ယခု ဤစာသင်ခန်းစာကို အကောင့်မလိုဘဲ လေ့လာနိုင်ပါသည်။',
    'The video is in preparation. You can study this written lesson now, with no account.',
    '영상은 준비 중입니다. 지금은 이 글 강의를 가입 없이 볼 수 있습니다.',
  ),
  next: L('အဆင့်စစ်မေးခွန်း ၁၀ ခု ဖြေရန်', 'Take the 10-question level check', '수준 확인 10문제 풀기'),
}

const STEPS = [
  {
    title: L('စာလုံးတစ်လုံးသည် အသံတစ်သံ', 'One block is one syllable', '글자 하나가 소리 하나'),
    body: L(
      'ကိုရီးယားစာလုံးတစ်လုံးတွင် ဗျည်းတစ်ခုနှင့် သရတစ်ခု အနည်းဆုံး ပါဝင်သည်။',
      'Every Korean block has at least one consonant and one vowel.',
      '한글 한 글자에는 자음과 모음이 적어도 하나씩 들어갑니다.',
    ),
    parts: ['ㄴ', 'ㅏ', '나'],
  },
  {
    title: L('သရ၏ ပုံစံက နေရာကို ဆုံးဖြတ်သည်', 'The vowel decides the layout', '모음 모양이 자리를 정합니다'),
    body: L(
      'ㅏ နှင့် ㅣ ကို ဗျည်း၏ ညာဘက်တွင် ရေးသည်။ ㅗ နှင့် ㅜ ကို ဗျည်းအောက်တွင် ရေးသည်။',
      'Write ㅏ and ㅣ to the right of the consonant. Write ㅗ and ㅜ below it.',
      'ㅏ와 ㅣ는 자음 오른쪽에, ㅗ와 ㅜ는 자음 아래에 씁니다.',
    ),
    parts: ['ㄴ', 'ㅗ', '노'],
  },
  {
    title: L('အောက်ဗျည်းကို အောက်ဆုံးတွင် ထည့်ပါ', 'A final consonant goes at the bottom', '받침은 맨 아래에'),
    body: L(
      'မြန်မာစာ၏ အသတ်ကဲ့သို့ အသံကို ပိတ်ပေးသည်။ ကိုရီးယားလို 받침 ဟု ခေါ်သည်။',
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
              <p className="equation" lang="ko">
                <span>{step.parts[0]}</span> + <span>{step.parts[1]}</span> ={' '}
                <strong>{step.parts[2]}</strong>
              </p>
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
