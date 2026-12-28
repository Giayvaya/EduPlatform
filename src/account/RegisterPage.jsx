import { useState } from 'react'
import { ADULT, ageOf } from '../../server/shapes.js'
import { meantEmail } from '../../server/rules.js'
import Fill from '../components/Fill'
import { call, goOn, refreshSession, useSession } from '../lib/account'
import { L, useLang } from '../lib/lang'
import { DRAFT, PRIVACY, TERMS_OF_USE } from './agreements'
import DemoStudent from './DemoStudent'
import { CodeForm, Steps } from './EmailCode'
import { EntryTabs, SignedIn } from './EntryPages'
import { EmailInput, ErrorNote, Field, Form, NewPassword } from './Form'
import { useCodeRequest } from './useCodeRequest'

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
  practice: L(
    'ဒီဖောင်ကို အဆုံးထိ စမ်းကြည့်လို့ရပါတယ်။ ဖြည့်လိုက်တာတွေကို ဘယ်ကိုမှ မပို့ဘဲ ဒီဘရောက်ဇာထဲမှာပဲ သိမ်းထားပါမယ်။',
    'You can try this form to the end. What you type is not sent anywhere. It stays in this browser.',
    '가입도 끝까지 체험할 수 있습니다. 입력한 내용은 전송되지 않고 이 브라우저에만 남습니다.',
  ),
  email: L('အီးမေးလ်', 'Email', '이메일'),
  emailHint: L('အကောင့်ဝင်တဲ့အခါ ဒီအီးမေးလ်ကို သုံးရပါမယ်။ အတည်ပြုကုဒ်ကို ဒီလိပ်စာဆီ ပို့ပေးပါမယ်။', 'You will sign in with this address. We’ll send a code there to check it.', '로그인할 때 쓰는 주소입니다. 이 주소로 인증번호를 보내 드립니다.'),
  meant: L('{email} လို့ ရေးချင်တာလား။', 'Did you mean {email}?', '{email} 주소가 맞나요?'),
  password: L('စကားဝှက်', 'Password', '비밀번호'),
  name: L('အမည်', 'Name', '이름'),
  birth: L('မွေးသက္ကရာဇ်', 'Date of birth', '생년월일'),
  year: L('ခုနှစ်', 'Year', '년'),
  month: L('လ', 'Month', '월'),
  day: L('ရက်', 'Day', '일'),
  phone: L('ဖုန်းနံပါတ် (မထည့်လည်း ရပါတယ်)', 'Phone number (optional)', '전화번호 (선택)'),
  abroad: L(
    'မြန်မာပြည်ပက နံပါတ်ဆိုရင် + နဲ့ နိုင်ငံကုဒ်ကို အရှေ့မှာ ထည့်ပါ။ ဥပမာ - +82\u00a010…',
    'For a number outside Myanmar, start with + and the country code, for example +82\u00a010…',
    '미얀마 밖의 번호는 +와 국가번호로 시작하세요. 예: +82\u00a010…',
  ),
  agree: L('သဘောတူညီချက်', 'Agreements', '약관 동의'),
  terms: L('အသုံးပြုမှု စည်းကမ်းချက်များကို သဘောတူပါတယ်။', 'I agree to the terms of use.', '이용약관에 동의합니다.'),
  termsRead: L('စည်းကမ်းချက်များ ဖတ်ရန်', 'Read the terms of use', '이용약관 보기'),
  privacy: L('ကိုယ်ရေးအချက်အလက် သိမ်းဆည်းအသုံးပြုတာကို သဘောတူပါတယ်။', 'I agree to how my personal information is used.', '개인정보 수집과 이용에 동의합니다.'),
  privacyRead: L('ကိုယ်ရေးအချက်အလက်ကို ဘယ်လိုသုံးလဲ ဖတ်ရန်', 'Read how your personal information is used', '개인정보 안내 보기'),
  guardian: L(
    'အသက် ၁၈ နှစ် မပြည့်သေးပါဘူး။ မိဘ ဒါမှမဟုတ် အုပ်ထိန်းသူက အကောင့်ဖွင့်ခွင့် ပေးထားပါတယ်။',
    'I am under 18, and my parent or guardian has agreed to this account.',
    '만 18세 미만이며, 부모님 또는 보호자가 가입에 동의했습니다.',
  ),
  next: L('အတည်ပြုကုဒ် ရယူရန်', 'Get the code', '인증번호 받기'),
  sent: L('{email} ဆီ ကုဒ် ပို့လိုက်ပါပြီ။ အီးမေးလ်ထဲက ဂဏန်း ၆ လုံးကို ရိုက်ထည့်ပါ။', 'We sent a code to {email}. Enter the 6 digits from the email.', '{email} 주소로 인증번호를 보냈습니다. 메일에 있는 숫자 6자리를 입력하세요.'),
  finish: L('အကောင့် ဖွင့်ရန်', 'Create my account', '가입 완료'),
}

const YEAR = new Date().getFullYear()
const range = (from, to) => Array.from({ length: to - from + 1 }, (_, at) => from + at)
const PARTS = {
  year: range(YEAR - 100, YEAR - 7).reverse(),
  month: range(1, 12),
  day: range(1, 31),
}
const twoDigits = (value) => String(value).padStart(2, '0')

/** Three lists instead of a calendar, because a calendar opens at today and a birthday is many years back. */
function BirthDate({ value, onChange }) {
  const { t, n, lang, month } = useLang()
  return (
    <fieldset className="birth">
      <legend className="form__label">{t(TEXT.birth)}</legend>
      {(lang === 'en' ? ['day', 'month', 'year'] : ['year', 'month', 'day']).map((part) => (
        <select key={part} name={part} aria-label={t(TEXT[part])} autoComplete={`bday-${part}`} required value={value[part]} onChange={(event) => onChange({ ...value, [part]: event.target.value })}>
          <option value="">{t(TEXT[part])}</option>
          {PARTS[part].map((item) => (
            <option key={item} value={twoDigits(item)}>
              {part === 'month' ? month(item) : n(item)}
            </option>
          ))}
        </select>
      ))}
    </fieldset>
  )
}

/** One agreement: the text folded below its own box. */
function Agreement({ name, label, read, lines }) {
  const { t } = useLang()
  return (
    <div className="agreement">
      <label className="check">
        <input type="checkbox" name={name} required />
        {t(label)}
      </label>
      <details>
        <summary>{t(read)}</summary>
        <ul className="facts">
          {lines.map((line) => (
            <li key={line.en}>{t(line)}</li>
          ))}
        </ul>
        <p className="small">{t(DRAFT)}</p>
      </details>
    </div>
  )
}

export default function RegisterPage({ route }) {
  const { t, lang } = useLang()
  const { ready, user, registering, payments, closed, error } = useSession()
  const code = useCodeRequest('register')
  const [email, setEmail] = useState('')
  const [birth, setBirth] = useState({ year: '', month: '', day: '' })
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
  const birthDate = `${birth.year}-${birth.month}-${birth.day}`
  const age = ageOf(birthDate)
  const meant = meantEmail(email)
  const waiting = Boolean(code.request)
  return (
    <div className="wrap page account">
      <h1>{t(TEXT.title)}</h1>
      {!waiting && (
        <>
          <p className="lead">{t(payments === 'off' ? TEXT.intro : TEXT.introBuy)}</p>
          {closed && <DemoStudent onDone={() => goOn(route, 'student')} />}
          <EntryTabs current="register" />
        </>
      )}
      <Steps at={waiting ? 1 : 0} />
      {/* Kept while the code is waited for, so "use another email" finds everything as it was typed. */}
      <Form
        hidden={waiting}
        submit={TEXT.next}
        onSend={async ({ name, phone, password, terms, privacy, guardian }) => {
          const form = { email, name, phone, password, birthDate, lang, acceptTerms: terms === 'on', acceptPrivacy: privacy === 'on', guardian: guardian === 'on' }
          code.start(email.trim(), await call('/register', form))
          window.scrollTo(0, 0)
        }}
      >
        {closed && <p className="demo-code">{t(TEXT.practice)}</p>}
        <div className="form__group">
          <Field label={TEXT.email} hint={TEXT.emailHint}>
            <EmailInput value={email} onChange={(event) => setEmail(event.target.value)} />
          </Field>
          {meant && (
            <button type="button" className="button button--quiet" onClick={() => setEmail(meant)}>
              <Fill text={t(TEXT.meant)} values={{ email: <strong className="address">{meant}</strong> }} />
            </button>
          )}
        </div>
        <NewPassword label={TEXT.password} name="password" email={email} />
        <Field label={TEXT.name}>
          <input name="name" autoComplete="name" required maxLength={80} />
        </Field>
        <BirthDate value={birth} onChange={setBirth} />
        <Field label={TEXT.phone} hint={TEXT.abroad}>
          <input name="phone" type="tel" autoComplete="tel" placeholder="09…" maxLength={40} />
        </Field>
        <fieldset className="terms">
          <legend>{t(TEXT.agree)}</legend>
          <Agreement name="terms" label={TEXT.terms} read={TEXT.termsRead} lines={TERMS_OF_USE} />
          <Agreement name="privacy" label={TEXT.privacy} read={TEXT.privacyRead} lines={PRIVACY} />
          {age !== null && age < ADULT && (
            <label className="check">
              <input type="checkbox" name="guardian" required />
              {t(TEXT.guardian)}
            </label>
          )}
        </fieldset>
      </Form>
      {waiting && (
        <CodeForm
          from={code}
          lead={TEXT.sent}
          submit={TEXT.finish}
          onSend={async (values) => {
            await call('/register/confirm', values)
            code.clear()
            await refreshSession({ signedOut: 0 })
            goOn(route, 'student')
          }}
        />
      )}
    </div>
  )
}
