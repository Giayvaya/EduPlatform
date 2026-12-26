import { useState } from 'react'
import { EXAMS } from '../data/courses'
import { call, useApi, useSession } from '../lib/account'
import { L, useLang } from '../lib/lang'
import CataloguePanel from './CataloguePanel'
import { ApplicationForm } from './EntryPages'
import { Action, Field, Form, InviteLink, Loaded } from './Form'
import { APPLICATION, ROLES, STATUS, courseTitle } from './words'

const TEXT = {
  mine: L('ကိုယ့်သင်ခန်းစာများ', 'My lessons', '내 강의'),
  none: L('သင်ခန်းစာ မရှိသေးပါဘူး။', 'No lessons yet.', '아직 강의가 없습니다.'),
  submit: L('သင်ခန်းစာ ပို့ရန်', 'Send a lesson', '강의 보내기'),
  how: L(
    'အောက်ကအချက်တွေကို ဖြည့်ပြီး ပို့ပါ။ ဗီဒီယိုကို နောက်စာမျက်နှာမှာ တင်နိုင်ပါတယ်။ ကျန်တာကို MiriStudy က လုပ်ပေးပါမယ်။',
    'Fill this in and send it. You upload the video on the next page. We do the rest.',
    '아래 내용을 적어 보내면 다음 화면에서 영상을 올릴 수 있습니다. 나머지는 저희가 만듭니다.',
  ),
  course: L('သင်တန်း', 'Course', '강좌'),
  title: L('သင်ခန်းစာ ခေါင်းစဉ်', 'Lesson title', '강의 제목'),
  transcript: L('သင်ခန်းစာမှာ ပြောထားတဲ့ စာသား', 'What you say in the lesson', '강의에서 말한 내용'),
  transcriptHint: L(
    'စာသားအပြည့်အစုံ ဒါမှမဟုတ် အသေးစိတ်မှတ်စု ထည့်ပါ။ စာရွက်စာတမ်းနဲ့ ဉာဏ်စမ်းကို ဒီစာသားကနေ ပြုလုပ်ပါတယ်။',
    'Paste the full script or detailed notes. The materials and quiz are made from this text.',
    '전체 대본이나 자세한 메모를 넣으세요. 이 내용으로 자료와 퀴즈를 만듭니다.',
  ),
  video: L('ဗီဒီယို လင့်ခ် (ဖိုင်တင်မယ်ဆိုရင် မလိုပါ)', 'Video link (not needed if you upload the file)', '영상 링크 (파일을 올리면 필요 없음)'),
  rights: L('ဒီသင်ခန်းစာမှာပါတဲ့ အကြောင်းအရာအားလုံးကို သုံးပိုင်ခွင့် ရှိပါတယ်။', 'I hold the rights to everything in this lesson.', '이 강의에 쓴 모든 내용의 권리가 있습니다.'),
  send: L('ပို့ရန်', 'Send', '보내기'),
  staff: L('လုပ်ငန်းစီမံခန့်ခွဲမှု', 'Operations', '운영 관리'),
  catalogue: L('ဆရာနဲ့ သင်တန်းများ', 'Teachers and courses', '선생님·강좌'),
  lessons: L('သင်ခန်းစာ ပြုလုပ်ခြင်း', 'Lesson production', '강의 제작'),
  applications: L('ဆရာလျှောက်လွှာများ', 'Applications', '강사 지원'),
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
  reset: L('စကားဝှက် ပြန်သတ်မှတ်ရန်', 'Reset password', '비밀번호 재설정'),
  disable: L('ပိတ်ရန်', 'Disable', '사용 중지'),
  enable: L('ပြန်ဖွင့်ရန်', 'Enable', '다시 사용'),
  disabled: L('ပိတ်ထားပါတယ်', 'Disabled', '중지됨'),
  give: L('သင်တန်း ပေးရန်', 'Give a course', '강좌 주기'),
}

/** Every course in the database, hidden ones too. */
function useCourseNames() {
  const { data } = useApi('/course-names')
  const courses = data?.courses ?? []
  const nameOf = (slug) => {
    const course = courses.find((item) => item.slug === slug)
    return course ? courseTitle(course) : slug
  }
  return { courses, nameOf }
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

export function StudioPage() {
  const { t } = useLang()
  const { courses } = useCourseNames()
  return (
    <div className="wrap page">
      <h1>{t(TEXT.mine)}</h1>
      <LessonList />
      <section className="panel">
        <h2>{t(TEXT.submit)}</h2>
        <p>{t(TEXT.how)}</p>
        <Form
          submit={TEXT.send}
          onSend={async (values) => {
            const { id } = await call('/submissions', { ...values, rightsConfirmed: values.rights === 'on' })
            window.location.hash = `#/work/${id}`
          }}
        >
          <Field label={TEXT.course}>
            <CourseSelect courses={courses} />
          </Field>
          <LessonFields />
          <label className="check">
            <input type="checkbox" name="rights" required />
            {t(TEXT.rights)}
          </label>
        </Form>
      </section>
    </div>
  )
}

export function LessonFields({ title, transcript, videoLink }) {
  return (
    <>
      <Field label={TEXT.title}>
        <input name="title" required maxLength={160} defaultValue={title} />
      </Field>
      <Field label={TEXT.transcript} hint={TEXT.transcriptHint}>
        <textarea name="transcript" rows={12} required maxLength={200000} defaultValue={transcript} />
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
  const [token, setToken] = useState(null)
  const review = (id, status) => async () => {
    const reply = await call(`/applications/${id}/review`, { status })
    if (reply.invite) setToken(reply.invite.token)
    list.reload()
  }
  return (
    <>
      {token && <InviteLink key={token} token={token} />}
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
  const { t } = useLang()
  const { courses, nameOf } = useCourseNames()
  const { user } = useSession()
  const list = useApi('/people')
  const [token, setToken] = useState(null)
  const [role, setRole] = useState('student')
  const roles = user.role === 'admin' ? ['student', 'instructor', 'staff'] : ['student', 'instructor']
  const manages = (person) => person.role !== 'admin' && (person.role !== 'staff' || user.role === 'admin')
  const act = (url, body) => async () => {
    const reply = await call(url, body)
    if (reply.token) setToken(reply.token)
    list.reload()
  }
  return (
    <>
      <section className="panel">
        <h2>{t(TEXT.invite)}</h2>
        <Form
          submit={TEXT.makeLink}
          onSend={async (values, form) => {
            setToken((await call('/people', values)).token)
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
        {token && <InviteLink key={token} token={token} />}
      </section>
      <Loaded from={list}>
        {({ people }) => (
          <ul className="rows rows--plain">
            {people.map((person) => (
              <li key={person.id}>
                <div>
                  <strong>{person.name}</strong> <span className="status">{t(ROLES[person.role])}</span>{' '}
                  {!person.phone_confirmed && <span className="status">{t(TEXT.unchecked)}</span>}{' '}
                  {!person.active && <span className="status status--changes_requested">{t(TEXT.disabled)}</span>}
                  <p className="small">
                    {[person.phone, ...person.courses.map((slug) => t(nameOf(slug)))].join(' | ')}
                  </p>
                </div>
                {manages(person) && (
                  <div className="actions">
                    <Action plain label={TEXT.reset} onRun={act(`/people/${person.id}/reset`, {})} />
                    {user.role === 'admin' && (
                      <Action
                        plain
                        label={person.active ? TEXT.disable : TEXT.enable}
                        onRun={act(`/people/${person.id}/active`, { active: !person.active })}
                      />
                    )}
                    {person.role === 'student' && (
                      <Form
                        className="form--inline"
                        submit={TEXT.give}
                        onSend={(values) => act(`/people/${person.id}/courses`, values)()}
                      >
                        <CourseSelect courses={courses} aria-label={t(TEXT.course)} />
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

const TABS = [
  { id: 'catalogue', name: TEXT.catalogue, view: CataloguePanel },
  { id: 'lessons', name: TEXT.lessons, view: LessonList },
  { id: 'applications', name: TEXT.applications, view: Applications },
  { id: 'people', name: TEXT.people, view: People },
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
      <View route={route} />
    </div>
  )
}
