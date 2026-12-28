import { TRIAL, enterTrial, useSession } from '../lib/account'
import { L, useLang } from '../lib/lang'
import { Action } from './Form'

const TEXT = {
  title: L('နမူနာ ကျောင်းသားအဖြစ် စမ်းကြည့်ပါ', 'Try it as a sample student', '예시 학생으로 체험하기'),
  body: L(
    'အကောင့်အစစ် ဖွင့်တာနဲ့ ငွေအစစ် ပေးချေတာ မရသေးပါဘူး။ နမူနာ ကျောင်းသားအဖြစ် သင်တန်းဝယ်တာကနေ သင်ခန်းစာကြည့်တာအထိ စမ်းကြည့်လို့ရပါတယ်။ ငွေ မကုန်ပါဘူး။',
    'Real accounts and payments aren’t open yet. As a sample student, you can try everything from buying a course to watching the lessons. You won’t be charged.',
    '실제 회원가입과 결제는 아직 열지 않았습니다. 예시 학생으로 강좌 구매부터 수강까지 체험할 수 있으며, 실제로 결제되지 않습니다.',
  ),
  go: L('နမူနာ ကျောင်းသားအဖြစ် ဆက်ရန်', 'Continue as a sample student', '예시 학생으로 계속'),
  trialTitle: L('ယာယီအကောင့်နဲ့ ဝင်ကြည့်ပါ', 'Try the temporary account', '임시 계정으로 체험하기'),
  trialBody: L(
    'အောက်က ID နဲ့ စကားဝှက်ကို ရိုက်ထည့်ပြီး ဝင်ပါ။ သင်တန်းဝယ်တာကနေ သင်ခန်းစာကြည့်တာအထိ စမ်းကြည့်လို့ရပြီး ငွေ မကုန်ပါဘူး။',
    'Sign in with the ID and password below. You can try everything from buying a course to watching the lessons, and you won’t be charged.',
    '아래 아이디와 비밀번호로 로그인하세요. 강좌 구매부터 수강까지 체험할 수 있으며, 실제로 결제되지 않습니다.',
  ),
  id: L('အကောင့် ID', 'ID', '아이디'),
  password: L('စကားဝှက်', 'Password', '비밀번호'),
  trialGo: L('ဒီအကောင့်နဲ့ တန်းဝင်ရန်', 'Sign in with this account', '이 계정으로 바로 로그인'),
  kept: L(
    'မှတ်တမ်းတွေကို ဒီဘရောက်ဇာထဲမှာပဲ သိမ်းထားပြီး အကောင့်ထွက်ရင် ပျက်သွားပါမယ်။',
    'Your activity is saved only in this browser and is deleted when you sign out.',
    '기록은 이 브라우저에만 저장되며, 로그아웃하면 삭제됩니다.',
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
