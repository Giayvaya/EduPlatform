import { call, goOn, refreshSession, useSession } from '../lib/account'
import { L, useLang } from '../lib/lang'
import DemoStudent from './DemoStudent'
import { EntryTabs, SignedIn } from './EntryPages'
import { ErrorNote, Field, Form, PasswordInput } from './Form'

const TEXT = {
  title: L('အကောင့်သစ် ဖွင့်ရန်', 'Create account', '회원가입'),
  intro: L(
    'ကျောင်းသားအကောင့်ကို အခမဲ့ ဖွင့်နိုင်ပါတယ်။ သင်တန်းတွေကိုတော့ ဝန်ထမ်းက ဖွင့်ပေးပါမယ်။',
    'A student account is free. Our staff will then open your courses.',
    '학생 계정은 무료입니다. 강좌는 가입한 뒤 직원이 열어 드립니다.',
  ),
  introBuy: L(
    'ကျောင်းသားအကောင့်ကို အခမဲ့ ဖွင့်နိုင်ပါတယ်။ သင်တန်းဝယ်ပြီးတာနဲ့ ချက်ချင်း လေ့လာလို့ရပါတယ်။',
    'A student account is free. Courses open as soon as you buy them.',
    '학생 계정은 무료입니다. 강좌는 구매하면 바로 들을 수 있습니다.',
  ),
  name: L('အမည်', 'Name', '이름'),
  phone: L('ဖုန်းနံပါတ်', 'Phone number', '전화번호'),
  abroad: L(
    'မြန်မာပြည်ပက နံပါတ်ဆိုရင် + နဲ့ နိုင်ငံကုဒ်ကို အရှေ့မှာ ထည့်ပါ။ ဥပမာ - +82\u00a010…',
    'For a number outside Myanmar, start with + and the country code, for example +82\u00a010…',
    '미얀마 밖의 번호는 +와 국가번호로 시작하세요. 예: +82\u00a010…',
  ),
  password: L('စကားဝှက်', 'Password', '비밀번호'),
  rule: L('အနည်းဆုံး စာလုံး ၁၀ လုံး ထည့်ပါ။ မမေ့နိုင်တဲ့ စာစုလေးတစ်ခု သုံးရင် ကောင်းပါတယ်။', 'At least 10 characters. A short phrase you’ll remember works well.', '10자 이상 입력하세요. 기억하기 쉬운 문장을 추천합니다.'),
  again: L('စကားဝှက်ကို ထပ်ရိုက်ပါ', 'Confirm password', '비밀번호 확인'),
  notice: L('ကိုယ်ရေးအချက်အလက်', 'Your personal information', '개인정보 안내'),
  draft: L('ဒီစာသားက မူကြမ်းပဲ ရှိပါသေးတယ်။ မဖွင့်ခင် ရှေ့နေက စစ်ဆေးရပါမယ်။', 'This text is a draft. A lawyer must check it before we open.', '이 내용은 초안입니다. 서비스를 열기 전에 변호사 확인이 필요합니다.'),
  accept: L('ဖတ်ပြီး သဘောတူပါတယ်။', 'I have read this and I agree.', '읽었으며 동의합니다.'),
}

// When this changes, raise PRIVACY_VERSION in server/workflow.js.
const NOTICE = [
  L(
    'ကိုယ့်အမည်၊ ဖုန်းနံပါတ်၊ ဝယ်ထားတဲ့ သင်တန်းတွေ၊ ကြည့်ပြီးသမျှ သင်ခန်းစာ၊ ဉာဏ်စမ်းနဲ့ စာမေးပွဲရမှတ်၊ မှတ်စုနဲ့ မေးခွန်းတွေကို သိမ်းထားပါမယ်။',
    'We store your name, phone number, purchases, the lessons you’ve watched, your quiz and test scores, notes and questions.',
    '이름, 전화번호, 구매한 강좌, 들은 강의, 퀴즈와 시험 점수, 노트, 질문을 저장합니다.',
  ),
  L('အကောင့်ဝင်ဖို့၊ သင်တန်းဖွင့်ပေးဖို့နဲ့ ဆက်သွယ်ဖို့ပဲ သုံးပါမယ်။', 'We use them only to sign you in, open your courses and contact you.', '로그인, 강좌 제공, 연락 목적으로만 사용합니다.'),
  L('စကားဝှက်ကို ဝန်ထမ်းတွေတောင် မမြင်နိုင်ပါဘူး။', 'Nobody can read your password, not even our staff.', '비밀번호는 직원도 볼 수 없습니다.'),
  L('အသက် ၁၈ နှစ် မပြည့်သေးရင် မိဘ ဒါမှမဟုတ် အုပ်ထိန်းသူဆီက အရင် ခွင့်တောင်းပါ။', 'If you are under 18, ask a parent or guardian first.', '만 18세 미만이면 먼저 보호자의 허락을 받으세요.'),
]

export default function RegisterPage({ route }) {
  const { t } = useLang()
  const { ready, user, registering, payments, closed, error } = useSession()
  if (!ready) return <div className="wrap page" />
  if (user) return <SignedIn user={user} />
  if (!registering && !closed) {
    return (
      <div className="wrap page account">
        <h1>{t(TEXT.title)}</h1>
        <ErrorNote error={error ?? { code: 'registration_closed' }} />
      </div>
    )
  }
  return (
    <div className="wrap page account">
      <h1>{t(TEXT.title)}</h1>
      <p className="lead">{t(payments === 'off' ? TEXT.intro : TEXT.introBuy)}</p>
      {closed && <DemoStudent onDone={() => goOn(route, 'student')} />}
      <EntryTabs current="register" />
      <Form
        submit={TEXT.title}
        closed={closed}
        onSend={async ({ name, phone, password, again, accept }) => {
          if (password !== again) throw Object.assign(new Error('different'), { code: 'password_match' })
          await call('/register', { name, phone, password, acceptTerms: accept === 'on' })
          await refreshSession()
          goOn(route, 'student')
        }}
      >
        <Field label={TEXT.name}>
          <input name="name" autoComplete="name" required maxLength={80} />
        </Field>
        <Field label={TEXT.phone} hint={TEXT.abroad}>
          <input name="phone" type="tel" autoComplete="username" placeholder="09…" required maxLength={40} />
        </Field>
        <Field label={TEXT.password} hint={TEXT.rule}>
          <PasswordInput name="password" autoComplete="new-password" />
        </Field>
        <Field label={TEXT.again}>
          <PasswordInput name="again" autoComplete="new-password" />
        </Field>
        <fieldset className="terms">
          <legend>{t(TEXT.notice)}</legend>
          <ul className="facts">
            {NOTICE.map((line) => (
              <li key={line.en}>{t(line)}</li>
            ))}
          </ul>
          <p className="small">{t(TEXT.draft)}</p>
          <label className="check">
            <input type="checkbox" name="accept" required />
            {t(TEXT.accept)}
          </label>
        </fieldset>
      </Form>
    </div>
  )
}
