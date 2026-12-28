import { useState } from 'react'
import { EXAMS } from '../data/courses'
import { SearchIcon } from '../components/Icons'
import { BookOpenIcon, QuestionIcon, ReceiptIcon } from '../components/dashboard/DashboardIcons'
import { TRIAL, call, enterTrial, goOn, homeOf, refreshSession, signOut, useApi, useSession } from '../lib/account'
import Fill from '../components/Fill'
import { L, fill, useLang } from '../lib/lang'
import { useRoute } from '../lib/route'
import DemoStudent from './DemoStudent'
import { Action, EmailInput, ErrorNote, Field, Form, Loaded, NewPassword, PasswordInput } from './Form'
import Icon from '../study/Icons'
import { NAMED, ROLES } from './words'

const TEXT = {
  login: L('အကောင့်ဝင်ရန်', 'Sign in', '로그인'),
  register: L('အကောင့်သစ် ဖွင့်ရန်', 'Create account', '회원가입'),
  either: L('အကောင့်ဝင်မလား၊ အသစ်ဖွင့်မလား', 'Sign in or register', '로그인 또는 회원가입'),
  phone: L('ဖုန်းနံပါတ်', 'Phone number', '전화번호'),
  email: L('အီးမေးလ်', 'Email', '이메일'),
  emailOrId: L('အီးမေးလ် (ဒါမှမဟုတ် ယာယီ ID)', 'Email (or the temporary ID)', '이메일 (또는 임시 아이디)'),
  remember: L('ဒီစက်မှာ အကောင့်ဝင်ထားရန်', 'Keep me signed in', '로그인 상태 유지'),
  forgotLink: L('စကားဝှက် မေ့နေလား။', 'Forgot your password?', '비밀번호를 잊으셨나요?'),
  details: L('အကောင့် အချက်အလက်', 'Your details', '내 정보'),
  birth: L('မွေးသက္ကရာဇ်', 'Date of birth', '생년월일'),
  phoneOptional: L('ဖုန်းနံပါတ် (မထည့်လည်း ရပါတယ်)', 'Phone number (optional)', '전화번호 (선택)'),
  saved: L('သိမ်းပြီးပါပြီ။', 'Saved.', '저장되었습니다.'),
  joinEmail: L('အကောင့်ဝင်တဲ့အခါ {email} ကို သုံးပါ။', 'You will sign in with {email}.', '로그인 이메일: {email}'),
  password: L('စကားဝှက်', 'Password', '비밀번호'),
  newPassword: L('စကားဝှက်အသစ်', 'New password', '새 비밀번호'),
  current: L('လက်ရှိ စကားဝှက်', 'Current password', '현재 비밀번호'),
  forgot: L('စကားဝှက် မေ့သွားရင် ဝန်ထမ်းဆီက လင့်ခ်အသစ် တောင်းပါ။', 'Forgot your password? Ask our staff for a new link.', '비밀번호를 잊으셨다면 직원에게 새 링크를 요청하세요.'),
  mine: L('ကိုယ့်အကောင့်', 'My account', '내 계정'),
  links: L('အကောင့် မီနူး', 'Account links', '계정 메뉴'),
  courses: L('ကိုယ့်သင်တန်းများ', 'My courses', '내 강좌'),
  coursesNote: L('ဝယ်ထားတဲ့ သင်တန်းတွေကို ဆက်လေ့လာရန်', 'Continue the courses you bought', '구매한 강좌 이어서 듣기'),
  purchases: L('ဝယ်ယူမှု မှတ်တမ်း', 'Purchases', '구매 내역'),
  purchasesNote: L('ဘာဝယ်ထားလဲ ကြည့်ပြီး ပြေစာ ဖွင့်ရန်', 'What you bought, with receipts', '구매한 강좌와 영수증 보기'),
  find: L('သင်တန်းအသစ် ရှာရန်', 'Find a new course', '새 강좌 찾기'),
  findNote: L('ဆရာနဲ့ သင်ရိုးကို ကြည့်ပြီး ရွေးရန်', 'Choose by teacher and curriculum', '선생님과 커리큘럼 보고 고르기'),
  help: L('အကူအညီ', 'Help', '도움말'),
  helpNote: L('မေးလေ့ရှိတဲ့ မေးခွန်းများ', 'Frequently asked questions', '자주 묻는 질문'),
  trial: L(
    'ဒါက ယာယီအကောင့်ပါ။ မှတ်တမ်းတွေကို ဒီဘရောက်ဇာထဲမှာပဲ သိမ်းထားပြီး အကောင့်ထွက်ရင် ပျက်သွားပါမယ်။',
    'This is a temporary account. Your activity is saved only in this browser and is deleted when you sign out.',
    '임시 계정입니다. 기록은 이 브라우저에만 저장되며, 로그아웃하면 삭제됩니다.',
  ),
  open: L('ကိုယ့်စာမျက်နှာကို သွားရန်', 'Go to my page', '내 페이지로'),
  retry: L('ထပ်ကြိုးစားရန်', 'Try again', '다시 시도'),
  logout: L('အကောင့်ထွက်ရန်', 'Sign out', '로그아웃'),
  change: L('စကားဝှက် ပြောင်းရန်', 'Change password', '비밀번호 변경'),
  changed: L('စကားဝှက် ပြောင်းပြီးပါပြီ။ တခြားစက်တွေကနေလည်း အကောင့်ထွက်ပေးထားပါတယ်။', 'Your password has been changed. Other devices have been signed out.', '비밀번호가 변경되었습니다. 다른 기기에서는 로그아웃되었습니다.'),
  join: L('အကောင့် ဖွင့်ရန်', 'Set up your account', '계정 만들기'),
  reset: L('စကားဝှက်အသစ် သတ်မှတ်ရန်', 'Choose a new password', '새 비밀번호 설정'),
  save: L('သိမ်းရန်', 'Save', '저장'),
  terms: L('ဆရာများအတွက် သဘောတူညီချက်', 'Terms for teachers', '선생님 콘텐츠 약관'),
  draft: L('ဒီစာသားက မူကြမ်းပဲ ရှိပါသေးတယ်။ မဖွင့်ခင် ရှေ့နေက စစ်ဆေးရပါမယ်။', 'This text is a draft. A lawyer must check it before we open.', '이 내용은 초안입니다. 서비스를 열기 전에 변호사 확인이 필요합니다.'),
  accept: L('ဖတ်ပြီး သဘောတူပါတယ်။', 'I have read this and I agree.', '읽었으며 동의합니다.'),
  apply: L('ဆရာအဖြစ် လျှောက်ထားရန်', 'Apply to teach', '선생님 지원'),
  applyIntro: L(
    'ကိုယ်က သင်ပြီး ဗီဒီယို ပို့ပေးရုံပါပဲ။ သင်ခန်းစာ စာရွက်၊ လေ့ကျင့်ခန်းစာအုပ်၊ ဉာဏ်စမ်းနဲ့ အနှစ်ချုပ်ကို MiriStudy ဘက်က လုပ်ပေးပါမယ်။',
    'You teach and send us the video. We make the handout, workbook, quiz and summary.',
    '강의를 촬영해 보내 주시면 자료, 교재, 퀴즈, 요약은 저희가 만들어 드립니다.',
  ),
  closed: L('ဆရာလျှောက်လွှာ မဖွင့်သေးပါဘူး။', 'Teacher applications aren’t open yet.', '아직 선생님 지원을 받지 않습니다.'),
  name: L('အမည်', 'Name', '이름'),
  exam: L('သင်ကြားမယ့် ဘာသာရပ်', 'Subject you teach', '가르칠 과목'),
  experience: L('သင်ကြားမှု အတွေ့အကြုံ', 'Teaching experience', '강의 경력'),
  sample: L('နမူနာသင်ခန်းစာ လင့်ခ် (မထည့်လည်း ရပါတယ်)', 'Sample lesson link (optional)', '샘플 강의 링크 (선택)'),
  noId: L('မှတ်ပုံတင်နံပါတ်နဲ့ လိပ်စာ မထည့်ပါနဲ့။', 'Don’t include your ID number or address.', '신분증 번호나 주소는 적지 마세요.'),
  send: L('ပို့ရန်', 'Send', '보내기'),
  sent: L('လျှောက်လွှာ ရပါပြီ။ စစ်ဆေးပြီးရင် ဖုန်းနဲ့ ဆက်သွယ်ပါမယ်။', 'We’ve received your application. We’ll call you once we’ve reviewed it.', '지원서가 접수되었습니다. 검토한 뒤 전화로 연락드리겠습니다.'),
}

const TERMS = [
  L('ဒီသင်ခန်းစာတွေကို ကိုယ်တိုင် ပြုလုပ်ထားတာဖြစ်ပြီး တခြားသူရဲ့ စာအုပ်၊ ဗီဒီယိုတွေကို ခွင့်ပြုချက်မရှိဘဲ မသုံးထားပါဘူး။', 'The lessons are my own work and do not use other people’s books or videos without permission.', '강의는 직접 만든 것이며, 다른 사람의 책이나 영상을 허락 없이 쓰지 않습니다.'),
  L('MiriStudy က သင်ခန်းစာတွေကို ထုတ်ဝေပြီး သင်ခန်းစာ စာရွက်၊ လေ့ကျင့်ခန်းစာအုပ်၊ ဉာဏ်စမ်းနဲ့ အနှစ်ချုပ်တွေ ပြုလုပ်နိုင်ပါတယ်။', 'MiriStudy may publish the lessons and make handouts, workbooks, quizzes and summaries from them.', 'MiriStudy는 강의를 공개하고 이를 바탕으로 자료, 교재, 퀴즈, 요약을 만들 수 있습니다.'),
  L('မူကြမ်းရေးဖို့ AI ကို သုံးပြီး ဝန်ထမ်းက ပြန်စစ်ပါတယ်။ ကိုယ့်နာမည်၊ အီးမေးလ်နဲ့ ဖုန်းနံပါတ်ကို AI ဆီ မပို့ပါဘူး။', 'AI is used to write drafts, and staff check them. My name, email address and phone number are not sent to the AI.', '초안 작성에 AI를 쓰고 직원이 검토합니다. 이름, 이메일, 전화번호는 AI에 보내지 않습니다.'),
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

const STUDENT_LINKS = [
  { href: '#/learn', icon: BookOpenIcon, name: TEXT.courses, note: TEXT.coursesNote },
  { href: '#/learn/purchases', icon: ReceiptIcon, name: TEXT.purchases, note: TEXT.purchasesNote },
  { href: '#/courses', icon: SearchIcon, name: TEXT.find, note: TEXT.findNote },
  { href: '#/help', icon: QuestionIcon, name: TEXT.help, note: TEXT.helpNote },
]

/** What the account holds. The email address is the account itself, so it is only shown. */
function Details({ user }) {
  const { t, day } = useLang()
  const account = useApi('/account', user.id)
  const [saved, setSaved] = useState(false)
  return (
    <>
      <h2>{t(TEXT.details)}</h2>
      <Loaded from={account}>
        {({ email, name, phone, birthDate }) => (
          <Form
            submit={TEXT.save}
            onSend={async (values) => {
              setSaved(false)
              await call('/account', values)
              await refreshSession()
              setSaved(true)
            }}
          >
            <dl className="account-facts">
              <div>
                <dt>{t(TEXT.email)}</dt>
                <dd className="address">{email}</dd>
              </div>
              {birthDate && (
                <div>
                  <dt>{t(TEXT.birth)}</dt>
                  <dd>{day(birthDate)}</dd>
                </div>
              )}
            </dl>
            <Field label={TEXT.name}>
              <input name="name" autoComplete="name" required maxLength={80} defaultValue={name} />
            </Field>
            <Field label={TEXT.phoneOptional}>
              <input name="phone" type="tel" autoComplete="tel" placeholder="09…" maxLength={40} defaultValue={phone} />
            </Field>
            {saved && <p role="status">{t(TEXT.saved)}</p>}
          </Form>
        )}
      </Loaded>
    </>
  )
}

/** The account page: what a signed-in person sees in place of the two forms. */
export function SignedIn({ user }) {
  const { t } = useLang()
  const { closed } = useSession()
  // When it was changed. A new value also empties the form.
  const [changed, setChanged] = useState(0)
  return (
    <div className="wrap page account">
      <h1>{t(TEXT.mine)}</h1>
      <div className="account-card">
        <span className="account-card__letter" aria-hidden="true">
          {[...user.name][0]}
        </span>
        <p>
          <strong>{fill(t(NAMED), { name: user.name })}</strong>
          {t(ROLES[user.role])}
        </p>
        <Action plain label={TEXT.logout} onRun={signOut} />
      </div>
      {closed && <p className="small">{t(TEXT.trial)}</p>}
      {user.role === 'student' ? (
        <nav className="account-links" aria-label={t(TEXT.links)}>
          {STUDENT_LINKS.map(({ href, icon: LinkIcon, name, note }) => (
            <a key={href} href={href}>
              <LinkIcon size={22} />
              <span>
                <strong>{t(name)}</strong>
                {t(note)}
              </span>
              <Icon name="arrow" size={18} />
            </a>
          ))}
        </nav>
      ) : (
        <div className="actions">
          <a className="button" href={homeOf(user.role)}>
            {t(TEXT.open)}
          </a>
        </div>
      )}
      <Details user={user} />
      {!closed && (
        <>
          <h2>{t(TEXT.change)}</h2>
          {changed > 0 && <p role="status">{t(TEXT.changed)}</p>}
          <Form
            key={changed}
            submit={TEXT.save}
            onSend={async (values) => {
              setChanged(0)
              await call('/password', values)
              setChanged(Date.now())
            }}
          >
            <Field label={TEXT.current}>
              <PasswordInput name="current" autoComplete="current-password" />
            </Field>
            <NewPassword label={TEXT.newPassword} name="next" email="" />
          </Form>
        </>
      )}
    </div>
  )
}

export function LoginPage({ route }) {
  const { t } = useLang()
  const { ready, user, payments, mail, closed } = useSession()
  const next = route.query.get('next')
  if (!ready) return <div className="wrap page" />
  if (user) return <SignedIn user={user} />
  const trial = payments === 'test'
  return (
    <div className="wrap page account">
      <h1>{t(TEXT.login)}</h1>
      {trial && <DemoStudent login onDone={() => goOn(route, 'student')} />}
      <EntryTabs current="login" />
      <Form
        submit={TEXT.login}
        onSend={async (values) => {
          if (trial && values.email.trim() === TRIAL.id && values.password === TRIAL.password) {
            await enterTrial()
            return goOn(route, 'student')
          }
          const { user: found, signedOut } = await call('/login', { ...values, remember: values.remember === 'on' })
          await refreshSession({ signedOut })
          goOn(route, found.role)
        }}
      >
        <Field label={trial ? TEXT.emailOrId : TEXT.email}>
          <EmailInput type={trial ? 'text' : 'email'} />
        </Field>
        <Field label={TEXT.password}>
          <PasswordInput name="password" autoComplete="current-password" />
        </Field>
        <div className="entry-row">
          <label className="check">
            <input type="checkbox" name="remember" defaultChecked />
            {t(TEXT.remember)}
          </label>
          {(mail || closed) && (
            <a className="text-link" href={`#/forgot${next ? `?next=${encodeURIComponent(next)}` : ''}`}>
              {t(TEXT.forgotLink)}
            </a>
          )}
        </div>
      </Form>
      {!mail && !closed && <p className="small">{t(TEXT.forgot)}</p>}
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
        {({ purpose, role, name, email }) => {
          const teacher = purpose === 'join' && role === 'instructor'
          return (
            <>
              <p className="lead">
                {name} ({t(ROLES[role])})
                <br />
                <Fill text={t(TEXT.joinEmail)} values={{ email: <strong className="address">{email}</strong> }} />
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
                <NewPassword label={TEXT.newPassword} name="password" email={email} />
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
      <Field label={TEXT.email}>
        <EmailInput autoComplete="off" />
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
