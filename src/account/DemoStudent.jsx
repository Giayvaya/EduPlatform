import { call, refreshSession } from '../lib/account'
import { L, useLang } from '../lib/lang'
import { Action } from './Form'

const TEXT = {
  title: L('နမူနာကျောင်းသားအဖြစ် စမ်းကြည့်ပါ', 'Try it as an example student', '예시 학생으로 체험하기'),
  body: L(
    'တကယ့်အကောင့်နဲ့ တကယ့်ငွေပေးချေမှုကို မဖွင့်သေးပါဘူး။ နမူနာကျောင်းသားအဖြစ်နဲ့ သင်တန်းဝယ်တာကနေ သင်ခန်းစာကြည့်တာအထိ စမ်းကြည့်လို့ရပါတယ်။ ငွေ မကုန်ပါဘူး။',
    'Real accounts and payments are not open yet. As an example student you can try everything, from buying a course to watching it. No money is taken.',
    '실제 회원가입과 결제는 아직 열지 않았습니다. 예시 학생으로 강좌 구매부터 수강까지 해 볼 수 있으며, 돈은 나가지 않습니다.',
  ),
  kept: L(
    'မှတ်တမ်းတွေက ဒီဘရောက်ဇာထဲမှာပဲ ရှိပြီး အကောင့်ထွက်ရင် ပျက်သွားပါမယ်။',
    'What you do stays in this browser and is deleted when you sign out.',
    '기록은 이 브라우저에만 남고, 로그아웃하면 지워집니다.',
  ),
  go: L('နမူနာကျောင်းသားအဖြစ် ဆက်ရန်', 'Continue as the example student', '예시 학생으로 계속'),
}

/** One press in place of an account, while the site has no database (src/lib/demo.js). */
export default function DemoStudent({ onDone }) {
  const { t } = useLang()
  return (
    <section className="demo-student">
      <h2>{t(TEXT.title)}</h2>
      <p>{t(TEXT.body)}</p>
      <p className="small">{t(TEXT.kept)}</p>
      <Action
        label={TEXT.go}
        onRun={async () => {
          await call('/sample-student', {})
          await refreshSession({ signedOut: 0 })
          onDone?.()
        }}
      />
    </section>
  )
}
