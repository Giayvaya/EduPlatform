import { TRIAL, enterTrial, useSession } from '../lib/account'
import { L, useLang } from '../lib/lang'
import { Action } from './Form'

const TEXT = {
  title: L('နမူနာကျောင်းသားအဖြစ် စမ်းကြည့်ပါ', 'Try it as an example student', '예시 학생으로 체험하기'),
  body: L(
    'တကယ့်အကောင့်နဲ့ တကယ့်ငွေပေးချေမှုကို မဖွင့်သေးပါဘူး။ နမူနာကျောင်းသားအဖြစ် သင်တန်းဝယ်တာကနေ သင်ခန်းစာကြည့်တာအထိ စမ်းကြည့်လို့ရပါတယ်။ ငွေ မကုန်ပါဘူး။',
    'Real accounts and payments are not open yet. As an example student you can try everything, from buying a course to watching it. No money is taken.',
    '실제 회원가입과 결제는 아직 열지 않았습니다. 예시 학생으로 강좌 구매부터 수강까지 해 볼 수 있으며, 돈은 나가지 않습니다.',
  ),
  go: L('နမူနာကျောင်းသားအဖြစ် ဆက်ရန်', 'Continue as the example student', '예시 학생으로 계속'),
  trialTitle: L('ယာယီအကောင့်နဲ့ ဝင်ကြည့်ပါ', 'Sign in with the temporary account', '임시 계정으로 로그인하기'),
  trialBody: L(
    'အောက်က ID နဲ့ စကားဝှက်ကို ရိုက်ထည့်ပြီး ဝင်ပါ။ သင်တန်းဝယ်တာကနေ သင်ခန်းစာကြည့်တာအထိ စမ်းကြည့်လို့ရပြီး ငွေ မကုန်ပါဘူး။',
    'Type the ID and password below. You can try everything, from buying a course to watching it, and no money is taken.',
    '아래 아이디와 비밀번호를 입력해 로그인하세요. 강좌 구매부터 수강까지 해 볼 수 있으며, 돈은 나가지 않습니다.',
  ),
  id: L('အကောင့် ID', 'ID', '아이디'),
  password: L('စကားဝှက်', 'Password', '비밀번호'),
  trialGo: L('ဒီအကောင့်နဲ့ တန်းဝင်ရန်', 'Sign in with it now', '이 계정으로 바로 로그인'),
  kept: L(
    'မှတ်တမ်းတွေက ဒီဘရောက်ဇာထဲမှာပဲ ရှိပြီး အကောင့်ထွက်ရင် ပျက်သွားပါမယ်။',
    'What you do stays in this browser and is deleted when you sign out.',
    '기록은 이 브라우저에만 남고, 로그아웃하면 지워집니다.',
  ),
}

/** One press in place of an account, where payments are only tests. `login`: beside the sign-in form, with what to type there. */
export default function DemoStudent({ onDone, login = false }) {
  const { t } = useLang()
  const { closed } = useSession()
  return (
    <section className="demo-student">
      <h2>{t(login ? TEXT.trialTitle : TEXT.title)}</h2>
      <p>{t(login ? TEXT.trialBody : TEXT.body)}</p>
      {login && (
        <dl>
          {['id', 'password'].map((name) => (
            <div key={name}>
              <dt>{t(TEXT[name])}</dt>
              <dd>{TRIAL[name]}</dd>
            </div>
          ))}
        </dl>
      )}
      {closed && <p className="small">{t(TEXT.kept)}</p>}
      <Action
        label={login ? TEXT.trialGo : TEXT.go}
        onRun={async () => {
          await enterTrial()
          onDone?.()
        }}
      />
    </section>
  )
}
