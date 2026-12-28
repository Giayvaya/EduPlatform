import { useEffect, useState } from 'react'
import Fill from '../components/Fill'
import { call, useAction } from '../lib/account'
import { L, fill, fillText, useLang } from '../lib/lang'
import { ErrorNote, Field, Form } from './Form'

const TEXT = {
  details: L('အချက်အလက် ဖြည့်ရန်', 'Your details', '정보 입력'),
  check: L('အီးမေးလ် အတည်ပြုရန်', 'Email check', '이메일 인증'),
  steps: L('အဆင့်များ', 'Steps', '진행 단계'),
  code: L('ဂဏန်း ၆ လုံး ကုဒ်', '6-digit code', '인증번호 6자리'),
  minutes: L(
    'ကုဒ်က {minutes} မိနစ်အတွင်းပဲ အသုံးဝင်ပါတယ်။ မတွေ့ရင် Spam (Junk) ဖိုင်တွဲထဲမှာလည်း ရှာကြည့်ပါ။',
    'The code works for {minutes} minutes. If you can’t find it, look in your spam or junk folder too.',
    '인증번호는 {minutes}분 동안 쓸 수 있습니다. 메일이 보이지 않으면 스팸함도 확인하세요.',
  ),
  wait: L('ကုဒ်အသစ် တောင်းလို့ရဖို့ {count} စက္ကန့်', 'New code in {count}s', '{count}초 뒤 다시 받기'),
  again: L('ကုဒ်အသစ် ပို့ခိုင်းရန်', 'Send a new code', '인증번호 다시 받기'),
  sent: L('ကုဒ်အသစ် ပို့လိုက်ပါပြီ။ နောက်ဆုံးရတဲ့ ကုဒ်ကို ရိုက်ထည့်ပါ။', 'We sent a new code. Enter the newest one.', '새 인증번호를 보냈습니다. 가장 최근 번호를 입력하세요.'),
  change: L('အီးမေးလ် ပြောင်းရန်', 'Use another email', '이메일 바꾸기'),
  demo: L(
    'အကောင့်အစစ် ဖွင့်တဲ့အခါ ဒီလိပ်စာဆီ အီးမေးလ် ရောက်လာပါမယ်။ အခုတော့ မပို့သေးလို့ ဒီကုဒ်ကို ရိုက်ထည့်ပါ - {code}',
    'Once real accounts open, the email will arrive at this address. Nothing is sent yet, so enter this code: {code}',
    '실제 계정을 열면 이 주소로 메일이 도착합니다. 지금은 보내지 않으니 이 번호를 입력하세요: {code}',
  ),
}

/** Where someone is while registering. */
export function Steps({ at }) {
  const { t, n } = useLang()
  return (
    <ol className="entry-steps" aria-label={t(TEXT.steps)}>
      {[TEXT.details, TEXT.check].map((name, index) => (
        <li key={name.en} aria-current={index === at ? 'step' : undefined}>
          <b>{n(index + 1)}</b>
          {t(name)}
        </li>
      ))}
    </ol>
  )
}

function Resend({ request, onSent }) {
  const { t, n } = useLang()
  const until = request.at + request.seconds * 1000
  const [now, setNow] = useState(() => Date.now())
  const left = Math.min(Math.ceil((until - now) / 1000), request.seconds)
  const { busy, error, run } = useAction(async () => onSent(await call('/codes/resend', { id: request.id })))
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(timer)
  }, [])
  return (
    <>
      <button type="button" className="button button--quiet" disabled={busy || left > 0} onClick={run}>
        {left > 0 ? fill(t(TEXT.wait), { count: n(left) }) : t(TEXT.again)}
      </button>
      <ErrorNote error={error} />
    </>
  )
}

/** The page after a code was sent. `lead` holds {email}. `children`: more fields below the code. */
export function CodeForm({ from: { request, keep, clear }, lead, submit, onSend, children }) {
  const { t, n } = useLang()
  const [again, setAgain] = useState(false)
  return (
    <>
      <p className="lead">
        <Fill text={t(lead)} values={{ email: <strong className="address">{request.email}</strong> }} />
      </p>
      {request.demo && (
        <p className="demo-code">
          <Fill text={t(TEXT.demo)} values={{ code: <strong>{request.demo}</strong> }} />
        </p>
      )}
      <Form submit={submit} onSend={(values) => onSend({ ...values, id: request.id })}>
        <Field label={TEXT.code} hint={request.demo ? undefined : fillText(TEXT.minutes, { minutes: n(request.minutes) })}>
          {/* The keyboard of a phone offers the code from the letter here. */}
          <input className="code-input" name="code" inputMode="numeric" autoComplete="one-time-code" autoFocus required maxLength={12} />
        </Field>
        {children}
      </Form>
      {again && <p role="status">{t(TEXT.sent)}</p>}
      <div className="entry-more">
        <Resend
          key={request.at}
          request={request}
          onSent={(reply) => {
            setAgain(!reply.demo)
            keep({ ...request, ...reply, at: Date.now() })
          }}
        />
        <button type="button" className="button button--quiet" onClick={clear}>
          {t(TEXT.change)}
        </button>
      </div>
    </>
  )
}
