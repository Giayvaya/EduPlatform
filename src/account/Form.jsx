import { useState } from 'react'
import { PASSWORD_MIN, passwordProblem } from '../../server/rules.js'
import Icon from '../study/Icons'
import { refreshSession, useAction, useSession } from '../lib/account'
import { errorText } from '../lib/errors'
import { L, fill, useLang } from '../lib/lang'

const TEXT = {
  show: L('စကားဝှက် ပြရန်', 'Show password', '비밀번호 보기'),
  hide: L('စကားဝှက် ဖျောက်ရန်', 'Hide password', '비밀번호 숨기기'),
  wait: L('ခဏစောင့်ပါ…', 'Please wait…', '잠시만 기다리세요…'),
  rule: L('အနည်းဆုံး စာလုံး {count} လုံး ထည့်ပါ။ မမေ့နိုင်တဲ့ စာစုလေးတစ်ခု သုံးရင် ကောင်းပါတယ်။', 'At least {count} characters. A short phrase you’ll remember works well.', '{count}자 이상 입력하세요. 기억하기 쉬운 문장을 추천합니다.'),
  more: L('နောက်ထပ် {count} လုံး လိုပါသေးတယ်။', '{count} more to go.', '{count}자 더 입력하세요.'),
  good: L('ဒီစကားဝှက်ကို သုံးလို့ရပါတယ်။', 'This password works.', '사용할 수 있는 비밀번호입니다.'),
  forgot: L('စကားဝှက် ပြန်သတ်မှတ်ရန်', 'Reset password', '비밀번호 재설정'),
  loading: L('ဖွင့်နေပါတယ်…', 'Loading…', '불러오는 중…'),
  copy: L('လင့်ခ်ကူးရန်', 'Copy link', '링크 복사'),
  login: L('အကောင့်ဝင်ရန်', 'Sign in', '로그인'),
  copied: L('ကူးပြီးပါပြီ', 'Copied', '복사됨'),
  link: L(
    'ဒီလင့်ခ်ကို သက်ဆိုင်သူဆီပဲ Telegram ဒါမှမဟုတ် Viber နဲ့ ပို့ပါ။ တစ်ကြိမ်ပဲ သုံးလို့ရပြီး ၇ ရက်ကြာရင် သက်တမ်းကုန်ပါမယ်။',
    'Send this link by Telegram or Viber, and only to the person it’s for. It works once and expires in 7 days.',
    '이 링크를 본인에게만 Telegram이나 Viber로 보내세요. 한 번만 쓸 수 있고 7일 뒤 만료됩니다.',
  ),
}

export function ErrorNote({ error }) {
  const { t } = useLang()
  const { user } = useSession()
  if (!error) return null
  return (
    <div className="error-note" role="alert">
      <p>{t(errorText(error))}</p>
      {/* The sign-in ended while the page was open. The page stays until the person has copied what they typed. */}
      {error.code === 'login_needed' && user && (
        <button type="button" className="button button--quiet" onClick={() => refreshSession()}>
          {t(TEXT.login)}
        </button>
      )}
      {error.code === 'email_taken' && !user && (
        <span className="actions">
          <a className="button button--quiet" href="#/login">
            {t(TEXT.login)}
          </a>
          <a className="button button--quiet" href="#/forgot">
            {t(TEXT.forgot)}
          </a>
        </span>
      )}
    </div>
  )
}

/** Shows loading and errors, then the content. */
export function Loaded({ from, children }) {
  const { t } = useLang()
  if (!from.data) return from.error ? <ErrorNote error={from.error} /> : <p role="status">{t(TEXT.loading)}</p>
  return (
    <>
      <ErrorNote error={from.error} />
      {children(from.data)}
    </>
  )
}

/** A form that calls `onSend(values)` and shows progress and errors. `beside`: another button next to the main one. */
export function Form({ onSend, submit, children, className = '', hidden = false, beside }) {
  const { t } = useLang()
  const { busy, error, run } = useAction(onSend)
  const send = (
    <button className="button" disabled={busy}>
      {t(busy ? TEXT.wait : submit)}
    </button>
  )
  return (
    <form
      className={`form ${className}`}
      hidden={hidden}
      onSubmit={(event) => {
        event.preventDefault()
        run(Object.fromEntries(new FormData(event.currentTarget)), event.currentTarget)
      }}
    >
      {children}
      <ErrorNote error={error} />
      {beside ? (
        <div className="actions">
          {send}
          {beside}
        </div>
      ) : (
        send
      )}
    </form>
  )
}

export function Field({ label, hint, children }) {
  const { t } = useLang()
  return (
    <label className="form__field">
      <span className="form__label">{t(label)}</span>
      {children}
      {hint && <span className="small">{t(hint)}</span>}
    </label>
  )
}

/** `value` and `onChange` may be left out. `type`: text where a temporary ID is accepted too. */
export function EmailInput({ type = 'email', ...rest }) {
  return <input name="email" type={type} inputMode="email" autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} placeholder="name@example.com" required maxLength={254} {...rest} />
}

/** A password with a button that shows what was typed. */
export function PasswordInput(props) {
  const { t } = useLang()
  const [shown, setShown] = useState(false)
  return (
    <span className="password">
      <input type={shown ? 'text' : 'password'} autoCapitalize="none" autoCorrect="off" spellCheck={false} required maxLength={200} {...props} />
      <button type="button" aria-label={t(shown ? TEXT.hide : TEXT.show)} onClick={() => setShown(!shown)}>
        <Icon name={shown ? 'hide' : 'show'} />
      </button>
    </span>
  )
}

/** A password that is chosen now. The line below says at once whether it can be used, by the server's own rules. */
export function NewPassword({ label, name, email }) {
  const { t, n } = useLang()
  const [value, setValue] = useState('')
  const problem = passwordProblem(value, email.trim().toLowerCase())
  const line = () => {
    if (!value) return fill(t(TEXT.rule), { count: n(PASSWORD_MIN) })
    if (problem === 'password_short') return fill(t(TEXT.more), { count: n(PASSWORD_MIN - value.length) })
    return t(problem ? errorText({ code: problem }) : TEXT.good)
  }
  return (
    <label className="form__field">
      <span className="form__label">{t(label)}</span>
      <PasswordInput name={name} autoComplete="new-password" value={value} onChange={(event) => setValue(event.target.value)} />
      <span className={`small ${value && !problem ? 'form__good' : ''}`}>
        {value && !problem && <Icon name="check" size={16} />}
        {line()}
      </span>
    </label>
  )
}

export function Action({ label, onRun, plain = false }) {
  const { t } = useLang()
  const { busy, error, run } = useAction(onRun)
  return (
    <span className="action">
      <button type="button" className={plain ? 'button button--quiet' : 'button'} disabled={busy} onClick={() => run()}>
        {t(busy ? TEXT.wait : label)}
      </button>
      <ErrorNote error={error} />
    </span>
  )
}

/** The one-time link for one person, shown once. The server keeps only its hash. */
export function InviteLink({ name, token }) {
  const { t } = useLang()
  const [copied, setCopied] = useState(false)
  const link = `${window.location.origin}/#/join/${token}`
  return (
    <div className="invite-link" role="status">
      <strong>{name}</strong>
      <p>{t(TEXT.link)}</p>
      <code>{link}</code>
      <button
        type="button"
        className="button button--quiet"
        onClick={() => navigator.clipboard.writeText(link).then(() => setCopied(true), () => {})}
      >
        {t(copied ? TEXT.copied : TEXT.copy)}
      </button>
    </div>
  )
}
