import { useState } from 'react'
import { EXAMS } from '../data/courses'
import { call, goOn, homeOf, refreshSession, signOut, useApi, useSession } from '../lib/account'
import { L, useLang } from '../lib/lang'
import { useRoute } from '../lib/route'
import DemoStudent from './DemoStudent'
import { Action, ErrorNote, Field, Form, Loaded, PasswordInput } from './Form'
import { ROLES } from './words'

const TEXT = {
  login: L('အကောင့်ဝင်ရန်', 'Sign in', '로그인'),
  register: L('အကောင့်သစ် ဖွင့်ရန်', 'Create an account', '회원가입'),
  either: L('အကောင့်ဝင်မလား၊ အသစ်ဖွင့်မလား', 'Sign in or register', '로그인 또는 회원가입'),
  phone: L('ဖုန်းနံပါတ်', 'Phone number', '전화번호'),
  password: L('စကားဝှက်', 'Password', '비밀번호'),
  newPassword: L('စကားဝှက်အသစ်', 'New password', '새 비밀번호'),
  current: L('လက်ရှိ စကားဝှက်', 'Current password', '현재 비밀번호'),
  rule: L('အနည်းဆုံး စာလုံး ၁၀ လုံး ထည့်ပါ။ မမေ့နိုင်တဲ့ စာစုလေးတစ်ခု သုံးရင် ကောင်းပါတယ်။', 'At least 10 characters. A phrase you will remember works well.', '10자 이상. 기억하기 쉬운 문장이 좋습니다.'),
  forgot: L('စကားဝှက် မေ့သွားရင် ဝန်ထမ်းဆီက လင့်ခ်အသစ် တောင်းပါ။', 'Forgot your password? Ask our staff for a new link.', '비밀번호를 잊었다면 직원에게 새 링크를 요청하세요.'),
  signedIn: L('အကောင့်ဝင်ထားပြီးပါပြီ', 'You are signed in', '로그인되어 있습니다'),
  open: L('ကိုယ့်စာမျက်နှာကို သွားရန်', 'Go to my page', '내 페이지로'),
  retry: L('ထပ်ကြိုးစားရန်', 'Try again', '다시 시도'),
  logout: L('ထွက်ရန်', 'Sign out', '로그아웃'),
  change: L('စကားဝှက် ပြောင်းရန်', 'Change password', '비밀번호 변경'),
  changed: L('စကားဝှက် ပြောင်းပြီးပါပြီ။ အခြားစက်များမှ ထွက်သွားပါပြီ။', 'Password changed. Other devices were signed out.', '비밀번호를 바꿨습니다. 다른 기기에서는 로그아웃됐습니다.'),
  join: L('အကောင့် ဖွင့်ရန်', 'Set up your account', '계정 만들기'),
  reset: L('စကားဝှက်အသစ် သတ်မှတ်ရန်', 'Choose a new password', '새 비밀번호 정하기'),
  save: L('သိမ်းရန်', 'Save', '저장'),
  terms: L('ဆရာများအတွက် သဘောတူညီချက်', 'Terms for instructors', '강사 콘텐츠 약관'),
  draft: L('ဒီစာသားက မူကြမ်းပဲ ရှိပါသေးတယ်။ မဖွင့်ခင် ရှေ့နေက စစ်ဆေးရပါမယ်။', 'This text is a draft. A lawyer must check it before we open.', '이 내용은 초안입니다. 서비스를 열기 전에 변호사 확인이 필요합니다.'),
  accept: L('ဖတ်ပြီး သဘောတူပါတယ်။', 'I have read this and I agree.', '읽었으며 동의합니다.'),
  apply: L('ဆရာအဖြစ် လျှောက်ထားရန်', 'Apply to teach', '강사 지원'),
  applyIntro: L(
    'သင်က သင်ကြားပြီး ဗီဒီယို ပို့ပေးပါ။ စာရွက်စာတမ်း၊ လေ့ကျင့်ခန်းစာအုပ်၊ ဉာဏ်စမ်းနဲ့ အနှစ်ချုပ်ကို MiriStudy ဘက်က လုပ်ပေးပါမယ်။',
    'You teach and send us the video. We make the handout, workbook, quiz and summary.',
    '강의를 찍어 보내 주세요. 자료, 교재, 퀴즈, 요약은 저희가 만듭니다.',
  ),
  closed: L('ဆရာလျှောက်လွှာ မဖွင့်သေးပါဘူး။', 'Teacher applications are not open yet.', '강사 지원을 아직 받지 않습니다.'),
  name: L('အမည်', 'Name', '이름'),
  exam: L('သင်ကြားမယ့် ဘာသာရပ်', 'Subject you teach', '가르칠 과목'),
  experience: L('သင်ကြားမှု အတွေ့အကြုံ', 'Teaching experience', '강의 경력'),
  sample: L('နမူနာသင်ခန်းစာ လင့်ခ် (မထည့်လည်း ရပါတယ်)', 'Sample lesson link (optional)', '샘플 강의 링크 (선택)'),
  noId: L('မှတ်ပုံတင်နံပါတ်နဲ့ လိပ်စာ မထည့်ပါနဲ့။', 'Do not include your ID number or address.', '신분증 번호나 주소는 적지 마세요.'),
  send: L('ပို့ရန်', 'Send', '보내기'),
  sent: L('လျှောက်လွှာ ရပါပြီ။ စစ်ဆေးပြီးရင် ဖုန်းနဲ့ ဆက်သွယ်ပါမယ်။', 'We have your application. We will contact you by phone after reviewing it.', '지원서를 받았습니다. 검토한 뒤 전화로 연락하겠습니다.'),
}

const TERMS = [
  L('ဒီသင်ခန်းစာတွေကို ကိုယ်တိုင် ပြုလုပ်ထားတာဖြစ်ပြီး တခြားသူရဲ့ စာအုပ်၊ ဗီဒီယိုတွေကို ခွင့်ပြုချက်မရှိဘဲ မသုံးထားပါဘူး။', 'The lessons are my own work and do not use other people’s books or videos without permission.', '강의는 직접 만든 것이며, 다른 사람의 책이나 영상을 허락 없이 쓰지 않습니다.'),
  L('MiriStudy က သင်ခန်းစာတွေကို ထုတ်ဝေပြီး စာရွက်စာတမ်း၊ လေ့ကျင့်ခန်းစာအုပ်၊ ဉာဏ်စမ်းနဲ့ အနှစ်ချုပ်တွေ ပြုလုပ်နိုင်ပါတယ်။', 'MiriStudy may publish the lessons and make handouts, workbooks, quizzes and summaries from them.', 'MiriStudy는 강의를 공개하고 이를 바탕으로 자료, 교재, 퀴즈, 요약을 만들 수 있습니다.'),
  L('မူကြမ်းရေးဖို့ AI ကို သုံးပြီး ဝန်ထမ်းက ပြန်စစ်ပါတယ်။ ကိုယ့်နာမည်နဲ့ ဖုန်းနံပါတ်ကို AI ဆီ မပို့ပါဘူး။', 'AI is used to write drafts, and staff check them. My name and phone number are not sent to the AI.', '초안 작성에 AI를 쓰고 직원이 검토합니다. 이름과 전화번호는 AI에 보내지 않습니다.'),
]

/** Moves between the two pages. Hidden while nobody can register. */
export function EntryTabs({ current }) {
  const { t } = useLang()
  const { registering, closed } = useSession()
  const { query } = useRoute()
  const next = query.get('next')
  if (!registering && !closed) return null
  return (
    <nav className="entry-tabs" aria-label={t(TEXT.either)}>
      {['login', 'register'].map((page) => (
        <a key={page} href={`#/${page}${next ? `?next=${encodeURIComponent(next)}` : ''}`} aria-current={page === current ? 'page' : undefined}>
          {t(TEXT[page])}
        </a>
      ))}
    </nav>
  )
}

/** What a signed-in person sees in place of the two forms. */
export function SignedIn({ user }) {
  const { t } = useLang()
  const { closed } = useSession()
  const [changed, setChanged] = useState(false)
  return (
    <div className="wrap page account">
      <h1>{t(TEXT.signedIn)}</h1>
      <p className="lead">
        {user.name} ({t(ROLES[user.role])})
      </p>
      <div className="actions">
        <a className="button" href={homeOf(user.role)}>
          {t(TEXT.open)}
        </a>
        <Action plain label={TEXT.logout} onRun={signOut} />
      </div>
      {!closed && (
        <>
          <h2>{t(TEXT.change)}</h2>
          {changed && <p role="status">{t(TEXT.changed)}</p>}
          <Form
            submit={TEXT.save}
            onSend={async (values, form) => {
              setChanged(false)
              await call('/password', values)
              form.reset()
              setChanged(true)
            }}
          >
            <Field label={TEXT.current}>
              <PasswordInput name="current" autoComplete="current-password" />
            </Field>
            <Field label={TEXT.newPassword} hint={TEXT.rule}>
              <PasswordInput name="next" autoComplete="new-password" />
            </Field>
          </Form>
        </>
      )}
    </div>
  )
}

export function LoginPage({ route }) {
  const { t } = useLang()
  const { ready, user, closed } = useSession()
  if (!ready) return <div className="wrap page" />
  if (user) return <SignedIn user={user} />
  return (
    <div className="wrap page account">
      <h1>{t(TEXT.login)}</h1>
      {closed && <DemoStudent onDone={() => goOn(route, 'student')} />}
      <EntryTabs current="login" />
      <Form
        submit={TEXT.login}
        closed={closed}
        onSend={async (values) => {
          const { user: found, signedOut } = await call('/login', values)
          await refreshSession({ signedOut })
          goOn(route, found.role)
        }}
      >
        <Field label={TEXT.phone}>
          <input name="phone" type="tel" autoComplete="username" placeholder="09…" required maxLength={40} />
        </Field>
        <Field label={TEXT.password}>
          <PasswordInput name="password" autoComplete="current-password" />
        </Field>
      </Form>
      <p className="small">{t(TEXT.forgot)}</p>
    </div>
  )
}

export function JoinPage({ route }) {
  const { t } = useLang()
  const invite = useApi(`/invites/${route.id}`)
  return (
    <div className="wrap page account">
      <h1>{t(invite.data?.purpose === 'reset' ? TEXT.reset : TEXT.join)}</h1>
      <Loaded from={invite}>
        {({ purpose, role, name }) => {
          const teacher = purpose === 'join' && role === 'instructor'
          return (
            <>
              <p className="lead">
                {name} ({t(ROLES[role])})
              </p>
              <Form
                submit={TEXT.save}
                onSend={async (values) => {
                  const reply = await call(`/invites/${route.id}`, {
                    password: values.password,
                    acceptTerms: values.accept === 'on',
                  })
                  await refreshSession()
                  window.location.hash = homeOf(reply.role)
                }}
              >
                <Field label={TEXT.newPassword} hint={TEXT.rule}>
                  <PasswordInput name="password" autoComplete="new-password" />
                </Field>
                {teacher && (
                  <fieldset className="terms">
                    <legend>{t(TEXT.terms)}</legend>
                    <ul className="facts">
                      {TERMS.map((term) => (
                        <li key={term.en}>{t(term)}</li>
                      ))}
                    </ul>
                    <p className="small">{t(TEXT.draft)}</p>
                    <label className="check">
                      <input type="checkbox" name="accept" required />
                      {t(TEXT.accept)}
                    </label>
                  </fieldset>
                )}
              </Form>
            </>
          )
        }}
      </Loaded>
    </div>
  )
}

/** Used by the public page, and by staff for people who apply in person. */
export function ApplicationForm({ onDone }) {
  const { t } = useLang()
  return (
    <Form
      submit={TEXT.send}
      onSend={async (values, form) => {
        await call('/applications', values)
        form.reset()
        onDone()
      }}
    >
      <Field label={TEXT.name}>
        <input name="name" required maxLength={80} autoComplete="off" />
      </Field>
      <Field label={TEXT.phone}>
        <input name="phone" type="tel" required maxLength={40} autoComplete="off" />
      </Field>
      <Field label={TEXT.exam}>
        <select name="exam" required>
          {EXAMS.map((exam) => (
            <option key={exam.id} value={exam.id}>
              {t(exam.name)}
            </option>
          ))}
        </select>
      </Field>
      <Field label={TEXT.experience} hint={TEXT.noId}>
        <textarea name="experience" rows={5} required maxLength={4000} />
      </Field>
      <Field label={TEXT.sample}>
        <input name="sampleUrl" type="url" placeholder="https://" maxLength={500} />
      </Field>
    </Form>
  )
}

export function ApplyPage() {
  const { t } = useLang()
  const { ready, recruiting, closed, error } = useSession()
  const [sent, setSent] = useState(false)
  return (
    <div className="wrap page account">
      <h1>{t(TEXT.apply)}</h1>
      <p className="lead">{t(TEXT.applyIntro)}</p>
      {ready && !recruiting && (error && !closed ? <ErrorNote error={error} /> : <p className="empty">{t(TEXT.closed)}</p>)}
      {recruiting && (sent ? <p className="empty" role="status">{t(TEXT.sent)}</p> : <ApplicationForm onDone={() => setSent(true)} />)}
    </div>
  )
}

/** Shows a page only to the right roles. The server checks again. */
export function Guard({ roles, children }) {
  const { t } = useLang()
  const { ready, user, error } = useSession()
  if (!ready) return <div className="wrap page" />
  if (user && roles.includes(user.role)) return children
  if (!user && error) {
    return (
      <div className="wrap page account">
        <h1>{t(TEXT.open)}</h1>
        <ErrorNote error={error} />
        <Action label={TEXT.retry} onRun={refreshSession} />
      </div>
    )
  }
  return (
    <div className="wrap page account">
      <h1>{t(TEXT.login)}</h1>
      <ErrorNote error={{ code: user ? 'not_allowed' : 'login_needed' }} />
      <a className="button" href={user ? homeOf(user.role) : `#/login?next=${encodeURIComponent(window.location.hash)}`}>
        {t(user ? TEXT.open : TEXT.login)}
      </a>
    </div>
  )
}
