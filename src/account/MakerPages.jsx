import { useState } from 'react'
import { EXAMS } from '../data/courses'
import { SHARED, priceOf, timeLeft } from '../data/catalogue'
import { call, useApi, useSession } from '../lib/account'
import { L, fill, useLang } from '../lib/lang'
import { findPaymentMethod } from '../lib/payment'
import CataloguePanel from './CataloguePanel'
import { ApplicationForm } from './EntryPages'
import { Action, ErrorNote, Field, Form, InviteLink, Loaded } from './Form'
import { QuestionDesk } from './Questions'
import { APPLICATION, ROLES, STATUS, courseTitle } from './words'

const TEXT = {
  none: L('သင်ခန်းစာ မရှိသေးပါဘူး။', 'No lessons yet.', '아직 강의가 없습니다.'),
  course: L('သင်တန်း', 'Course', '강좌'),
  title: L('သင်ခန်းစာ ခေါင်းစဉ်', 'Lesson title', '강의 제목'),
  transcript: L('သင်ခန်းစာမှာ ပြောထားတဲ့ စာသား', 'What you say in the lesson', '강의에서 말한 내용'),
  scriptHint: L(
    'သင်ထောက်ကူစာရွက်နဲ့ ဉာဏ်စမ်းကို AI နဲ့ ရေးမယ်ဆိုရင် လိုပါတယ်။ ကိုယ်တိုင်ရေးမယ်ဆိုရင် မလိုပါဘူး။',
    'Needed when AI writes the materials and quiz. Leave it empty if you write them by hand.',
    'AI로 자료와 퀴즈를 쓸 때 필요합니다. 직접 쓰면 비워 두세요.',
  ),
  video: L('ဗီဒီယို လင့်ခ် (ဖိုင်တင်မယ်ဆိုရင် မလိုပါ)', 'Video link (not needed if you upload the file)', '영상 링크 (파일을 올리면 필요 없음)'),
  staff: L('လုပ်ငန်းစီမံခန့်ခွဲမှု', 'Operations', '운영 관리'),
  catalogue: L('ဆရာနဲ့ သင်တန်းများ', 'Teachers and courses', '선생님·강좌'),
  lessons: L('သင်ခန်းစာ ပြုလုပ်ခြင်း', 'Lesson production', '강의 제작'),
  applications: L('ဆရာလျှောက်လွှာများ', 'Applications', '선생님 지원'),
  unchecked: L('ဖုန်းနံပါတ် မစစ်ရသေး', 'Phone not checked', '전화번호 미확인'),
  people: L('အကောင့်များ', 'Accounts', '계정'),
  approvedCount: L('အတည်ပြုပြီး', 'approved', '승인'),
  noApplications: L('လျှောက်လွှာ မရှိသေးပါဘူး။', 'No applications yet.', '아직 지원서가 없습니다.'),
  approve: L('လက်ခံရန်', 'Approve', '승인'),
  decline: L('လက်မခံရန်', 'Decline', '거절'),
  sample: L('နမူနာသင်ခန်းစာ', 'Sample lesson', '샘플 강의'),
  addApplication: L('လျှောက်လွှာ ကိုယ်တိုင်ထည့်ရန်', 'Add an application', '지원서 직접 추가'),
  invite: L('အကောင့်ဖိတ်ရန်', 'Invite a person', '계정 초대'),
  role: L('အခန်းကဏ္ဍ', 'Role', '역할'),
  name: L('အမည်', 'Name', '이름'),
  phone: L('ဖုန်းနံပါတ်', 'Phone number', '전화번호'),
  makeLink: L('လင့်ခ် ပြုလုပ်ရန်', 'Make the link', '링크 만들기'),
  search: L('ရှာရန်', 'Search', '찾기'),
  searchBy: L('နာမည် ဒါမှမဟုတ် ဖုန်းနံပါတ်', 'Name or phone number', '이름 또는 전화번호'),
  nobody: L('ဒီနာမည် ဒါမှမဟုတ် ဖုန်းနံပါတ်နဲ့ အကောင့် မတွေ့ပါဘူး။', 'No account has this name or number.', '이 이름이나 번호의 계정이 없습니다.'),
  reset: L('စကားဝှက် ပြန်သတ်မှတ်ရန်', 'Reset password', '비밀번호 재설정'),
  disable: L('ပိတ်ရန်', 'Disable', '사용 중지'),
  enable: L('ပြန်ဖွင့်ရန်', 'Enable', '다시 사용'),
  disabled: L('ပိတ်ထားပါတယ်', 'Disabled', '중지됨'),
  give: L('သင်တန်း ပေးရန်', 'Give a course', '강좌 부여'),
  period: L('ကြည့်လို့ရမယ့်ကာလ', 'Access period', '수강 기간'),
  ownPeriod: L('သင်တန်းရဲ့ ပုံမှန်ကာလ', "The course's own period", '강좌의 기본 기간'),
  accessEnded: L('ကြည့်လို့ရတဲ့ရက် ကုန်သွားပါပြီ', 'Access has ended', '수강 기간 종료'),
  endNow: L('အခုပဲ ရပ်ရန်', 'End it now', '지금 종료'),
  questions: L('မေးခွန်းများ', 'Questions', '질문'),
  openMaterials: L('သင်ထောက်ကူစာရွက် ဖွင့်ပေးရန်', 'Open the materials', '자료 열람 허용'),
  closeMaterials: L('သင်ထောက်ကူစာရွက် ပြန်ပိတ်ရန်', 'Close the materials', '자료 열람 해제'),
  hasMaterials: L('သင်ထောက်ကူစာရွက် ကြည့်ခွင့်ရှိ', 'Can open materials', '자료 열람 가능'),
  sales: L('ဝယ်ယူမှုများ', 'Purchases', '구매 내역'),
  noSales: L('ဝယ်ယူမှု မရှိသေးပါဘူး။', 'No purchases yet.', '아직 구매 내역이 없습니다.'),
  test: L('စမ်းသပ်ငွေပေးချေမှု', 'Test payment', '테스트 결제'),
}

/** Every course in the database, hidden ones too. */
function useCourseNames() {
  const { data, error } = useApi('/course-names')
  const courses = data?.courses ?? []
  const nameOf = (slug) => {
    const course = courses.find((item) => item.slug === slug)
    return course ? courseTitle(course) : slug
  }
  return { courses, nameOf, error }
}

function CourseSelect({ courses, ...props }) {
  const { t } = useLang()
  return (
    <select name="courseSlug" required {...props}>
      {courses.map((course) => (
        <option key={course.slug} value={course.slug}>
          {t(courseTitle(course))}
        </option>
      ))}
    </select>
  )
}

function LessonList() {
  const { t, n } = useLang()
  const { nameOf } = useCourseNames()
  const list = useApi('/submissions')
  return (
    <Loaded from={list}>
      {({ submissions }) =>
        submissions.length === 0 ? (
          <p className="empty">{t(TEXT.none)}</p>
        ) : (
          <ul className="rows">
            {submissions.map((item) => (
              <li key={item.id}>
                <a href={`#/work/${item.id}`}>
                  <span>
                    <strong>{item.title}</strong>
                    <span className="small">
                      {t(nameOf(item.course_slug))} | {item.instructor}
                    </span>
                  </span>
                  <span className="rows__side">
                    <span className={`status status--${item.status}`}>{t(STATUS[item.status])}</span>
                    <span className="small">
                      {n(`${item.approved}/4`)} {t(TEXT.approvedCount)}
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        )
      }
    </Loaded>
  )
}

export function LessonFields({ title, transcript, videoLink }) {
  return (
    <>
      <Field label={TEXT.title}>
        <input name="title" required maxLength={160} defaultValue={title} />
      </Field>
      <Field label={TEXT.transcript} hint={TEXT.scriptHint}>
        <textarea name="transcript" rows={12} maxLength={200000} defaultValue={transcript} />
      </Field>
      <Field label={TEXT.video}>
        <input name="videoLink" type="url" placeholder="https://" maxLength={500} defaultValue={videoLink} />
      </Field>
    </>
  )
}

function Applications() {
  const { t } = useLang()
  const list = useApi('/applications')
  const [made, setMade] = useState(null) // The link of the person who was just approved.
  const review = (id, status) => async () => {
    const reply = await call(`/applications/${id}/review`, { status })
    if (reply.invite) setMade({ id, token: reply.invite.token })
    list.reload()
  }
  return (
    <>
      <Loaded from={list}>
        {({ applications }) =>
          applications.length === 0 ? (
            <p className="empty">{t(TEXT.noApplications)}</p>
          ) : (
            <ul className="rows rows--plain">
              {applications.map((item) => (
                <li key={item.id}>
                  <div>
                    <strong>{item.name}</strong>{' '}
                    <span className="status">{t(APPLICATION[item.status])}</span>
                    <p className="small">
                      {t(EXAMS.find((exam) => exam.id === item.exam).name)} | {item.phone}
                    </p>
                    <p className="pre">{item.experience}</p>
                    {item.sample_url && (
                      <a className="text-link" href={item.sample_url} target="_blank" rel="noreferrer noopener">
                        {t(TEXT.sample)}
                      </a>
                    )}
                    {made?.id === item.id && <InviteLink name={item.name} token={made.token} />}
                  </div>
                  {['new', 'reviewing'].includes(item.status) && (
                    <div className="actions">
                      <Action label={TEXT.approve} onRun={review(item.id, 'approved')} />
                      <Action plain label={TEXT.decline} onRun={review(item.id, 'rejected')} />
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )
        }
      </Loaded>
      <section className="panel">
        <h2>{t(TEXT.addApplication)}</h2>
        <ApplicationForm onDone={list.reload} />
      </section>
    </>
  )
}

function People() {
  const { t, n } = useLang()
  const { courses, nameOf, error } = useCourseNames()
  const { user } = useSession()
  const list = useApi('/people')
  const [found, setFound] = useState(null) // { text, people } after a search
  const [made, setMade] = useState(null) // The newest link: { id, name, token }. A new person has no id yet.
  const [role, setRole] = useState('student')
  const roles = user.role === 'admin' ? ['student', 'instructor', 'staff'] : ['student', 'instructor']
  const manages = (person) => person.role !== 'admin' && (person.role !== 'staff' || user.role === 'admin')
  const act = (person, action, body) => async () => {
    const reply = await call(`/people/${person.id}/${action}`, body)
    if (reply.token) setMade({ id: person.id, name: person.name, token: reply.token })
    list.reload()
    if (found) await search(found.text)
  }
  const search = async (text) => setFound(text.trim() ? { text, ...(await call('/people/search', { text })) } : null)
  return (
    <>
      <ErrorNote error={error} />
      <section className="panel">
        <h2>{t(TEXT.invite)}</h2>
        <Form
          submit={TEXT.makeLink}
          onSend={async (values, form) => {
            setMade({ name: values.name, token: (await call('/people', values)).token })
            form.reset()
            setRole('student')
          }}
        >
          <Field label={TEXT.role}>
            <select name="role" value={role} onChange={(event) => setRole(event.target.value)}>
              {roles.map((item) => (
                <option key={item} value={item}>
                  {t(ROLES[item])}
                </option>
              ))}
            </select>
          </Field>
          <Field label={TEXT.name}>
            <input name="name" required maxLength={80} autoComplete="off" />
          </Field>
          <Field label={TEXT.phone}>
            <input name="phone" type="tel" required maxLength={40} autoComplete="off" />
          </Field>
          {role === 'student' && (
            <Field label={TEXT.course}>
              <CourseSelect courses={courses} />
            </Field>
          )}
        </Form>
        {made && !made.id && <InviteLink key={made.token} name={made.name} token={made.token} />}
      </section>
      <Form className="form--inline" submit={TEXT.search} onSend={({ text }) => search(text)}>
        <input type="search" name="text" maxLength={80} autoComplete="off" aria-label={t(TEXT.searchBy)} placeholder={t(TEXT.searchBy)} />
      </Form>
      {found?.people.length === 0 && (
        <p className="empty" role="status">
          {t(TEXT.nobody)}
        </p>
      )}
      <Loaded from={list}>
        {({ people }) => (
          <ul className="rows rows--plain">
            {(found?.people ?? people).map((person) => (
              <li key={person.id}>
                <div>
                  <strong>{person.name}</strong> <span className="status">{t(ROLES[person.role])}</span>{' '}
                  {!person.phone_confirmed && <span className="status">{t(TEXT.unchecked)}</span>}{' '}
                  {!person.active && <span className="status status--off">{t(TEXT.disabled)}</span>}
                  {person.materials && <span className="status status--approved">{t(TEXT.hasMaterials)}</span>}
                  <p className="small">
                    {person.phone}
                  </p>
                  {person.courses.map(({ slug, endsAt }) => (
                    <p key={slug} className="small">
                      {t(nameOf(slug))} · {timeLeft(endsAt, { t, n }, TEXT.accessEnded)}
                    </p>
                  ))}
                  {made?.id === person.id && <InviteLink key={made.token} name={person.name} token={made.token} />}
                </div>
                {manages(person) && (
                  <div className="actions">
                    <Action plain label={TEXT.reset} onRun={act(person, 'reset', {})} />
                    {user.role === 'admin' && (
                      <Action
                        plain
                        label={person.active ? TEXT.disable : TEXT.enable}
                        onRun={act(person, 'active', { active: !person.active })}
                      />
                    )}
                    {person.role === 'instructor' && (
                      <Action
                        plain
                        label={person.materials ? TEXT.closeMaterials : TEXT.openMaterials}
                        onRun={act(person, 'materials', { allowed: !person.materials })}
                      />
                    )}
                    {person.role === 'student' && (
                      <Form
                        className="form--inline"
                        submit={TEXT.give}
                        onSend={(values) => act(person, 'courses', values)()}
                      >
                        <CourseSelect courses={courses} aria-label={t(TEXT.course)} />
                        <select name="period" aria-label={t(TEXT.period)}>
                          <option value="">{t(TEXT.ownPeriod)}</option>
                          {[30, 90, 180, 365].map((days) => (
                            <option key={days} value={days}>
                              {fill(t(SHARED.days), { count: n(days) })}
                            </option>
                          ))}
                          <option value="none">{t(SHARED.noEnd)}</option>
                          <option value="0">{t(TEXT.endNow)}</option>
                        </select>
                      </Form>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </Loaded>
    </>
  )
}

function Sales() {
  const { t, n, date } = useLang()
  const list = useApi('/purchases')
  return (
    <Loaded from={list}>
      {({ purchases }) =>
        purchases.length === 0 ? (
          <p className="empty">{t(TEXT.noSales)}</p>
        ) : (
          <ul className="rows history">
            {purchases.map((row) => (
              <li key={row.id}>
                <span>
                  <strong>{t(courseTitle(row))}</strong>
                  <span className="small">
                    {[row.name, row.phone, date(row.created_at), findPaymentMethod(row.paid_with)?.name, row.method === 'test' && t(TEXT.test)].filter(Boolean).join(' · ')}
                  </span>
                </span>
                <span className="history__price">{row.amount_mmk > 0 && priceOf(row.amount_mmk, { t, n })}</span>
              </li>
            ))}
          </ul>
        )
      }
    </Loaded>
  )
}

const TABS = [
  { id: 'catalogue', name: TEXT.catalogue, view: CataloguePanel },
  { id: 'lessons', name: TEXT.lessons, view: LessonList },
  { id: 'questions', name: TEXT.questions, view: QuestionDesk },
  { id: 'applications', name: TEXT.applications, view: Applications },
  { id: 'people', name: TEXT.people, view: People },
  { id: 'sales', name: TEXT.sales, view: Sales },
]

export function StaffPage({ route }) {
  const { t } = useLang()
  const tab = TABS.find((item) => item.id === route.id) ?? TABS[0]
  const View = tab.view
  return (
    <div className="wrap page">
      <h1>{t(TEXT.staff)}</h1>
      <nav className="chips" aria-label={t(TEXT.staff)}>
        {TABS.map((item) => (
          <a key={item.id} href={`#/staff/${item.id}`} aria-current={item === tab ? 'page' : undefined}>
            {t(item.name)}
          </a>
        ))}
      </nav>
      <View />
    </div>
  )
}
