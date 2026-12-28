import { useState } from 'react'
import Icon from '../study/Icons'
import { refreshSession, useAction, useSession } from '../lib/account'
import { errorText } from '../lib/errors'
import { L, useLang } from '../lib/lang'

const TEXT = {
  show: L('စကားဝှက် ပြရန်', 'Show password', '비밀번호 보기'),
  hide: L('စကားဝှက် ဖျောက်ရန်', 'Hide password', '비밀번호 숨기기'),
  wait: L('ခဏစောင့်ပါ…', 'Please wait…', '잠시만 기다리세요…'),
  closed: L(
    'အကောင့်စနစ် မဖွင့်သေးပါဘူး။ ဒါက နမူနာစာမျက်နှာမို့ ဖြည့်လိုက်တာတွေကို ဘယ်ကိုမှ မပို့ပါဘူး။',
    'Accounts aren’t open yet. This is a preview, so nothing you type is sent.',
    '아직 계정 서비스를 열지 않았습니다. 미리보기 화면이라 입력한 내용은 전송되지 않습니다.',
  ),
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

/** A form that calls `onSend(values)` and shows progress and errors. When `closed` it can only be looked at. `beside`: another button next to the main one. */
export function Form({ onSend, submit, children, className = '', closed = false, beside }) {
  const { t } = useLang()
  const { busy, error, run } = useAction(onSend)
  const send = (
    <button className="button" disabled={busy || closed}>
      {t(busy ? TEXT.wait : submit)}
    </button>
  )
  return (
    <form
      className={`form ${className}`}
      onSubmit={(event) => {
        event.preventDefault()
        run(Object.fromEntries(new FormData(event.currentTarget)), event.currentTarget)
      }}
    >
      {closed && <p className="error-note">{t(TEXT.closed)}</p>}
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

/** A password with a button that shows what was typed. */
export function PasswordInput({ name, autoComplete }) {
  const { t } = useLang()
  const [shown, setShown] = useState(false)
  return (
    <span className="password">
      <input name={name} type={shown ? 'text' : 'password'} autoComplete={autoComplete} autoCapitalize="none" spellCheck={false} required maxLength={200} />
      <button type="button" aria-label={t(shown ? TEXT.hide : TEXT.show)} onClick={() => setShown(!shown)}>
        <Icon name={shown ? 'hide' : 'show'} />
      </button>
    </span>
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
