import { useState } from 'react'
import { call, goOn, refreshSession, useSession } from '../lib/account'
import { L, useLang } from '../lib/lang'
import { CodeForm } from './EmailCode'
import { SignedIn } from './EntryPages'
import { EmailInput, ErrorNote, Field, Form, NewPassword } from './Form'
import { useCodeRequest } from './useCodeRequest'

const TEXT = {
  title: L('စကားဝှက် ပြန်သတ်မှတ်ရန်', 'Reset your password', '비밀번호 재설정'),
  lead: L('အကောင့်ဖွင့်တုန်းက သုံးခဲ့တဲ့ အီးမေးလ်ကို ရိုက်ထည့်ပါ။ စကားဝှက်အသစ် သတ်မှတ်ဖို့ ကုဒ် ပို့ပေးပါမယ်။', 'Enter the email address of your account. We’ll send you a code to choose a new password.', '가입할 때 쓴 이메일을 입력하세요. 새 비밀번호를 설정할 수 있는 인증번호를 보내 드립니다.'),
  email: L('အီးမေးလ်', 'Email', '이메일'),
  next: L('ကုဒ် ရယူရန်', 'Get the code', '인증번호 받기'),
  sent: L(
    '{email} နဲ့ အကောင့်ရှိရင် ကုဒ် ပို့ပေးပြီးပါပြီ။ ကုဒ်နဲ့ စကားဝှက်အသစ်ကို ရိုက်ထည့်ပါ။',
    'If {email} has an account, we’ve sent it a code. Enter the code and a new password.',
    '{email} 주소로 만든 계정이 있으면 인증번호를 보냈습니다. 인증번호와 새 비밀번호를 입력하세요.',
  ),
  password: L('စကားဝှက်အသစ်', 'New password', '새 비밀번호'),
  save: L('စကားဝှက် ပြောင်းပြီး ဝင်ရန်', 'Change password and sign in', '비밀번호 바꾸고 로그인'),
  others: L('စကားဝှက်ပြောင်းပြီးရင် တခြားစက်တွေကနေ အကောင့်ထွက်ပေးပါမယ်။', 'Other devices will be signed out.', '비밀번호를 바꾸면 다른 기기에서는 로그아웃됩니다.'),
  back: L('အကောင့်ဝင်တဲ့ စာမျက်နှာကို ပြန်သွားရန်', 'Back to sign in', '로그인으로 돌아가기'),
}

/** A forgotten password. The page never tells whether an address has an account. */
export default function ForgotPage({ route }) {
  const { t, lang } = useLang()
  const { ready, user, mail, closed, error } = useSession()
  const code = useCodeRequest('reset')
  const [email, setEmail] = useState('')
  if (!ready) return <div className="wrap page" />
  if (user) return <SignedIn user={user} />
  return (
    <div className="wrap page account">
      <h1>{t(TEXT.title)}</h1>
      {!mail && !closed ? (
        <ErrorNote error={error ?? { code: 'mail_off' }} />
      ) : code.request ? (
        <CodeForm
          from={code}
          lead={TEXT.sent}
          submit={TEXT.save}
          onSend={async (values) => {
            const { user: found } = await call('/password/reset', values)
            code.clear()
            await refreshSession({ signedOut: 0 })
            goOn(route, found.role)
          }}
        >
          {/* For the browser's own list of passwords. */}
          <input type="email" name="username" autoComplete="username" value={code.request.email} readOnly hidden />
          <NewPassword label={TEXT.password} name="password" email={code.request.email} />
          <p className="small">{t(TEXT.others)}</p>
        </CodeForm>
      ) : (
        <>
          <p className="lead">{t(TEXT.lead)}</p>
          <Form submit={TEXT.next} onSend={async () => code.start(email.trim(), await call('/password/forgot', { email, lang }))}>
            <Field label={TEXT.email}>
              <EmailInput value={email} onChange={(event) => setEmail(event.target.value)} />
            </Field>
          </Form>
        </>
      )}
      <p className="entry-back">
        <a className="text-link" href="#/login">
          {t(TEXT.back)}
        </a>
      </p>
    </div>
  )
}
