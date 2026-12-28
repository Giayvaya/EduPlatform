import TeacherPhoto from '../components/TeacherPhoto'
import { SHARED } from '../data/catalogue'
import { EXAMS } from '../data/courses'
import { DIFFICULTY_LEVELS, DIFFICULTY_NAMES } from '../data/coursesData'
import { call, useAction, useApi } from '../lib/account'
import { L, LANGUAGES, useLang } from '../lib/lang'
import { useRoute } from '../lib/route'
import { Action, ErrorNote, Field, Form, Loaded } from './Form'
import { AnsweringPanel, CourseStudy } from './StudyPanels'
import { courseTitle, lessonTitle } from './words'

const TEXT = {
  none: L('ဆရာ မထည့်ရသေးပါဘူး။', 'No teachers yet.', '아직 선생님이 없습니다.'),
  add: L('ဆရာအသစ် ထည့်ရန်', 'Add a teacher', '선생님 추가'),
  details: L('ဆရာအချက်အလက်', 'Teacher details', '선생님 정보'),
  name: L('နာမည်', 'Name', '이름'),
  subject: L('ဘာသာရပ်', 'Subject', '과목'),
  headline: L('တစ်ကြောင်း မိတ်ဆက်', 'One-line introduction', '한 줄 소개'),
  about: L('ပညာအရည်အချင်းနဲ့ အတွေ့အကြုံ', 'Qualifications and experience', '자격과 경력'),
  order: L('အစဉ်', 'Order', '순서'),
  live: L('ဝဘ်ဆိုက်မှာ ဖော်ပြရန်', 'Show on the site', '사이트에 공개'),
  isLive: L('ဖော်ပြထားပါတယ်', 'On the site', '공개 중'),
  notLive: L('ဖျောက်ထားပါတယ်', 'Hidden', '숨김'),
  save: L('သိမ်းရန်', 'Save', '저장'),
  view: L('ဝဘ်ဆိုက်မှာ ကြည့်ရန်', 'See it on the site', '사이트에서 보기'),
  back: L('ဆရာအားလုံး', 'All teachers', '전체 선생님'),
  photo: L('ဓာတ်ပုံ', 'Photo', '사진'),
  photoHint: L('ပုံကို စတုရန်းပုံ ဖြတ်ပြီး သေးအောင် လုပ်ပေးပါမယ်။', 'It’s cropped to a square and made smaller for you.', '정사각형으로 자르고 작게 줄여 저장합니다.'),
  curriculum: L('သင်ရိုးအစီအစဉ်', 'Curriculum', '커리큘럼'),
  stage: L('အဆင့်', 'Step', '단계'),
  editStage: L('အဆင့်ကို ပြင်ရန်', 'Edit this step', '단계 수정'),
  addStage: L('အဆင့်အသစ် ထည့်ရန်', 'Add a step', '단계 추가'),
  removeStage: L('ဒီအဆင့်ကို ဖျက်ရန်', 'Delete this step', '이 단계 삭제'),
  note: L('ရှင်းလင်းချက် တစ်ကြောင်း', 'One-line description', '한 줄 설명'),
  noCourse: L('သင်တန်း မရှိသေးပါဘူး။ ဝဘ်ဆိုက်မှာ “ပြင်ဆင်နေပါတယ်” လို့ ပြပါမယ်။', 'No course yet. The site shows “Coming soon”.', '아직 강좌가 없습니다. 사이트에는 ‘준비 중’으로 표시됩니다.'),
  addCourse: L('သင်တန်းအသစ် ထည့်ရန်', 'Add a course', '강좌 추가'),
  course: L('သင်တန်းအချက်အလက်', 'Course details', '강좌 정보'),
  title: L('ခေါင်းစဉ်', 'Title', '제목'),
  intro: L('မိတ်ဆက်', 'Introduction', '소개'),
  audience: L('ဘယ်သူတွေအတွက်လဲ', 'Who it is for', '추천 대상'),
  goals: L('ဘာတွေ တတ်လာမလဲ (တစ်ကြောင်းမှာ တစ်ခု)', 'What students learn (one on each line)', '배울 내용 (한 줄에 하나씩)'),
  level: L('ခက်ခဲမှုအဆင့်', 'Level', '난이도'),
  days: L('ကြည့်လို့ရတဲ့ ရက်အရေအတွက်', 'Days of access', '수강 기간 (일)'),
  price: L('ဈေးနှုန်း (ကျပ်)', 'Price (MMK)', '가격 (짯)'),
  priceHint: L('မထည့်ရင် “ဈေးနှုန်း မသတ်မှတ်ရသေးပါ” လို့ ပြပါမယ်။', 'Left empty, the site shows “Price not set yet”.', '비워 두면 ‘가격 미정’으로 표시됩니다.'),
  lang: L('ဉာဏ်စမ်းနဲ့ စာအုပ် ဘာသာစကား', 'Language of the quiz and textbook', '퀴즈와 교재의 언어'),
  lessons: L('သင်ခန်းစာများ', 'Lessons', '강의 목록'),
  noLesson: L('သင်ခန်းစာ မထည့်ရသေးပါဘူး။', 'No lessons yet.', '아직 강의가 없습니다.'),
  addLesson: L('သင်ခန်းစာအသစ် ထည့်ရန်', 'Add a lesson', '강의 추가'),
  work: L('ဗီဒီယိုနဲ့ သင်ထောက်ကူစာရွက် လုပ်ရန်', 'Video and materials', '영상·자료 만들기'),
  workHint: L(
    'ဗီဒီယိုဖိုင် တင်ဖို့၊ အနှစ်ချုပ်၊ ဉာဏ်စမ်းနဲ့ PDF လုပ်ဖို့ စာမျက်နှာကို ဖွင့်ပါမယ်။',
    'Opens the page where you upload the video and make the summary, quiz and PDFs.',
    '영상 파일을 올리고 요약, 퀴즈, PDF를 만드는 화면이 열립니다.',
  ),
  rights: L('ဒီဗီဒီယိုကို အသုံးပြုခွင့် ရှိပါတယ်။', 'We hold the rights to use this recording.', '이 영상을 쓸 권리가 있습니다.'),
  removeLesson: L('ဒီသင်ခန်းစာကို ဖျက်ရန်', 'Delete this lesson', '이 강의 삭제'),
  minutes: L('ကြာချိန် (မိနစ်)', 'Length (minutes)', '길이 (분)'),
  free: L('အခမဲ့ (လူတိုင်း ကြည့်လို့ရမယ်)', 'Free: anyone can watch', '맛보기로 누구나 보기'),
  isFree: L('အခမဲ့', 'Free', '맛보기'),
  link: L('အခမဲ့သင်ခန်းစာအတွက် YouTube ဒါမှမဟုတ် Bunny လင့်ခ်', 'YouTube or Bunny player link, for a free lesson only', '맛보기용 YouTube 또는 Bunny 재생 링크'),
  langHint: L('အင်္ဂလိပ်ကို မဖြစ်မနေ ဖြည့်ပါ။ ကျန်တာကို မဖြည့်ရင် အင်္ဂလိပ်လို ပြပါမယ်။', 'English is required. Empty languages show the English text.', '영어는 꼭 입력하세요. 비워 둔 언어는 영어로 표시됩니다.'),
}

const NAMES = {
  my: L('မြန်မာ', 'Burmese', '미얀마어'),
  en: L('အင်္ဂလိပ်', 'English', '영어'),
  ko: L('ကိုရီးယား', 'Korean', '한국어'),
}

/** The same text in three languages. `from` holds the saved values, such as title_my. */
function Words({ name, label, from, long = false, required = false, max, hint }) {
  const { t } = useLang()
  const Input = long ? 'textarea' : 'input'
  return (
    <fieldset className="words">
      <legend className="form__label">{t(label)}</legend>
      {LANGUAGES.map(({ code }) => (
        <label key={code} className="form__field">
          <span className="small">{t(NAMES[code])}</span>
          <Input
            name={`${name}_${code}`}
            lang={code}
            defaultValue={from?.[`${name}_${code}`] ?? ''}
            required={required && code === 'en'}
            maxLength={max}
            {...(long && { rows: 4 })}
          />
        </label>
      ))}
      {hint && <span className="small words__hint">{t(hint)}</span>}
    </fieldset>
  )
}

function NumberField({ name, label, value, max, hint, required = false }) {
  return (
    <Field label={label} hint={hint}>
      <input name={name} type="number" inputMode="numeric" min={1} max={max} defaultValue={value ?? ''} required={required} />
    </Field>
  )
}

function Check({ name, label, checked }) {
  const { t } = useLang()
  return (
    <label className="check">
      <input type="checkbox" name={name} defaultChecked={checked} />
      {t(label)}
    </label>
  )
}

function LiveMark({ live }) {
  const { t } = useLang()
  return <span className={`status ${live ? 'status--published' : ''}`}>{t(live ? TEXT.isLive : TEXT.notLive)}</span>
}

function ExamField({ value }) {
  const { t } = useLang()
  return (
    <Field label={TEXT.subject}>
      <select name="exam" defaultValue={value}>
        {EXAMS.map((exam) => (
          <option key={exam.id} value={exam.id}>
            {t(exam.name)}
          </option>
        ))}
      </select>
    </Field>
  )
}

const teacherName = (teacher) => ({ en: teacher.name_en, ...(teacher.name_my && { my: teacher.name_my }), ...(teacher.name_ko && { ko: teacher.name_ko }) })
const go = (query) => (window.location.hash = `#/staff/catalogue${query}`)

/** Teachers, curriculum, courses and lesson lists. ?teacher=<id> and ?course=<slug> open one of them. */
export default function CataloguePanel() {
  const { query } = useRoute()
  const all = useApi('/manage')
  return (
    <Loaded from={all}>
      {(data) => {
        const course = data.courses.find((item) => item.slug === query.get('course'))
        const teacher = data.teachers.find((item) => item.id === (course?.teacher_id ?? query.get('teacher')))
        if (course) return <CourseEditor key={course.slug} course={course} teacher={teacher} data={data} reload={all.reload} />
        if (teacher) return <TeacherEditor key={teacher.id} teacher={teacher} data={data} reload={all.reload} />
        return <TeacherList data={data} reload={all.reload} />
      }}
    </Loaded>
  )
}

function TeacherList({ data, reload }) {
  const { t, n } = useLang()
  const addTeacher = async (values) => {
    const { id } = await call('/manage/teachers', values)
    reload()
    go(`?teacher=${id}`)
  }
  return (
    <>
      {data.teachers.length === 0 ? (
        <p className="empty">{t(TEXT.none)}</p>
      ) : (
        <ul className="rows">
          {data.teachers.map((teacher) => (
            <li key={teacher.id}>
              <a href={`#/staff/catalogue?teacher=${teacher.id}`}>
                <span>
                  <strong>{t(teacherName(teacher))}</strong>
                  <span className="small">
                    {[t(EXAMS.find((exam) => exam.id === teacher.exam).name), `${t(SHARED.courses)} ${n(data.courses.filter((item) => item.teacher_id === teacher.id).length)}`, teacher.sample && t(SHARED.sample)]
                      .filter(Boolean)
                      .join(' | ')}
                  </span>
                </span>
                <LiveMark live={teacher.live} />
              </a>
            </li>
          ))}
        </ul>
      )}
      <section className="panel">
        <h2>{t(TEXT.add)}</h2>
        <TeacherForm submit={TEXT.add} position={data.teachers.length + 1} onSend={addTeacher} />
      </section>
    </>
  )
}

function TeacherForm({ teacher, submit, position, onSend }) {
  return (
    <Form submit={submit} onSend={(values) => onSend({ ...values, live: values.live === 'on' })}>
      <Words name="name" label={TEXT.name} from={teacher} max={80} required hint={TEXT.langHint} />
      <ExamField value={teacher?.exam} />
      <Words name="headline" label={TEXT.headline} from={teacher} max={200} />
      <Words name="about" label={TEXT.about} from={teacher} max={4000} long />
      <NumberField name="position" label={TEXT.order} value={teacher?.position ?? position} max={999} required />
      <Check name="live" label={TEXT.live} checked={teacher?.live} />
    </Form>
  )
}

function TeacherEditor({ teacher, data, reload }) {
  const { t, n } = useLang()
  const stages = data.stages.filter((stage) => stage.teacher_id === teacher.id)
  return (
    <>
      <div className="actions">
        <a className="text-link" href="#/staff/catalogue">
          {t(TEXT.back)}
        </a>
        <a className="text-link" href={`#/courses/teacher/${teacher.slug}`}>
          {t(TEXT.view)}
        </a>
      </div>
      <h2>
        {t(teacherName(teacher))} <LiveMark live={teacher.live} />
      </h2>

      <section className="panel">
        <h2>{t(TEXT.curriculum)}</h2>
        {stages.map((stage, index) => {
          const courses = data.courses.filter((course) => course.stage_id === stage.id)
          return (
            <div key={stage.id} className="material">
              <h3>
                {n(index + 1)}. {t({ en: stage.name_en, ...(stage.name_my && { my: stage.name_my }), ...(stage.name_ko && { ko: stage.name_ko }) })}
              </h3>
              {courses.length === 0 ? (
                <p className="small">{t(TEXT.noCourse)}</p>
              ) : (
                <ul className="rows">
                  {courses.map((course) => (
                    <li key={course.slug}>
                      <a href={`#/staff/catalogue?course=${course.slug}`}>
                        <strong>{t(courseTitle(course))}</strong>
                        <LiveMark live={course.live} />
                      </a>
                    </li>
                  ))}
                </ul>
              )}
              <details>
                <summary>{t(TEXT.editStage)}</summary>
                <StageForm stage={stage} submit={TEXT.save} onSend={(values) => call(`/manage/stages/${stage.id}`, values).then(reload)} />
                {courses.length === 0 && <Action plain label={TEXT.removeStage} onRun={() => call(`/manage/stages/${stage.id}/remove`, {}).then(reload)} />}
              </details>
            </div>
          )
        })}
        <details>
          <summary>{t(TEXT.addStage)}</summary>
          <StageForm
            key={stages.length}
            position={stages.length + 1}
            submit={TEXT.addStage}
            onSend={(values) => call('/manage/stages', { ...values, teacherId: teacher.id }).then(reload)}
          />
        </details>
      </section>

      {stages.length > 0 && (
        <section className="panel">
          <details>
            <summary>{t(TEXT.addCourse)}</summary>
            <CourseForm
              submit={TEXT.addCourse}
              stages={stages}
              exam={teacher.exam}
              onSend={async (values) => {
                const { slug } = await call('/manage/courses', values)
                reload()
                go(`?course=${slug}`)
              }}
            />
          </details>
        </section>
      )}

      <section className="panel">
        <h2>{t(TEXT.photo)}</h2>
        <PhotoField teacher={teacher} onDone={reload} />
      </section>

      <AnsweringPanel key={`${teacher.user_id}-${teacher.can_answer}`} teacher={teacher} accounts={data.accounts} reload={reload} />

      <section className="panel">
        <h2>{t(TEXT.details)}</h2>
        <TeacherForm teacher={teacher} submit={TEXT.save} onSend={(values) => call(`/manage/teachers/${teacher.id}`, values).then(reload)} />
      </section>
    </>
  )
}

function StageForm({ stage, position, submit, onSend }) {
  return (
    <Form submit={submit} onSend={onSend}>
      <Words name="name" label={TEXT.name} from={stage} max={80} required />
      <Words name="note" label={TEXT.note} from={stage} max={300} />
      <NumberField name="position" label={TEXT.order} value={stage?.position ?? position} max={999} required />
    </Form>
  )
}

const PHOTO_SIZE = 480

/** Cuts the middle square out of a picture and makes it small enough to keep in the database. */
async function shrink(file) {
  let picture
  try {
    picture = await createImageBitmap(file)
  } catch {
    throw Object.assign(new Error('not a picture'), { code: 'photo_wrong' })
  }
  const side = Math.min(picture.width, picture.height)
  const canvas = Object.assign(document.createElement('canvas'), { width: PHOTO_SIZE, height: PHOTO_SIZE })
  const pen = canvas.getContext('2d')
  pen.fillStyle = '#fff' // JPEG has no see-through parts.
  pen.fillRect(0, 0, PHOTO_SIZE, PHOTO_SIZE)
  pen.drawImage(picture, (picture.width - side) / 2, (picture.height - side) / 2, side, side, 0, 0, PHOTO_SIZE, PHOTO_SIZE)
  picture.close()
  return canvas.toDataURL('image/jpeg', 0.85)
}

function PhotoField({ teacher, onDone }) {
  const { busy, error, run } = useAction(async (file) => {
    await call(`/manage/teachers/${teacher.id}/photo`, { photo: await shrink(file) })
    onDone()
  })
  return (
    <div className="photo-field">
      <TeacherPhoto teacher={teacher} />
      <Field label={TEXT.photo} hint={TEXT.photoHint}>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={busy}
          onChange={(event) => {
            const [file] = event.target.files
            event.target.value = ''
            if (file) run(file)
          }}
        />
      </Field>
      <ErrorNote error={error} />
    </div>
  )
}

/** `stages` are the teacher's own steps, so a course cannot move to another teacher by mistake. */
function CourseForm({ course, stages, exam, submit, onSend }) {
  const { t, n } = useLang()
  return (
    <Form submit={submit} onSend={(values) => onSend({ ...values, live: values.live === 'on' })}>
      <Words name="title" label={TEXT.title} from={course} max={160} required hint={TEXT.langHint} />
      <Field label={TEXT.stage}>
        <select name="stageId" defaultValue={course?.stage_id} required>
          {stages.map((stage, index) => (
            <option key={stage.id} value={stage.id}>
              {n(index + 1)}. {t({ en: stage.name_en, ...(stage.name_my && { my: stage.name_my }), ...(stage.name_ko && { ko: stage.name_ko }) })}
            </option>
          ))}
        </select>
      </Field>
      <ExamField value={course?.exam ?? exam} />
      <Field label={TEXT.level}>
        <select name="level" defaultValue={course?.level}>
          {DIFFICULTY_LEVELS.map((level) => (
            <option key={level} value={level}>
              {t(DIFFICULTY_NAMES[level])}
            </option>
          ))}
        </select>
      </Field>
      <Words name="intro" label={TEXT.intro} from={course} max={1000} long />
      <Words name="audience" label={TEXT.audience} from={course} max={1000} long />
      <Words name="goals" label={TEXT.goals} from={course} max={2000} long />
      <Field label={TEXT.lang}>
        <select name="lang" defaultValue={course?.lang ?? 'my'}>
          {LANGUAGES.map(({ code }) => (
            <option key={code} value={code}>
              {t(NAMES[code])}
            </option>
          ))}
        </select>
      </Field>
      <NumberField name="days" label={TEXT.days} value={course?.days} max={3650} />
      <NumberField name="price" label={TEXT.price} value={course?.price_mmk} max={100000000} hint={TEXT.priceHint} />
      <NumberField name="position" label={TEXT.order} value={course?.position ?? 1} max={999} required />
      <Check name="live" label={TEXT.live} checked={course?.live} />
    </Form>
  )
}

function CourseEditor({ course, teacher, data, reload }) {
  const { t, n } = useLang()
  const lessons = data.lessons.filter((lesson) => lesson.course_slug === course.slug)
  return (
    <>
      <div className="actions">
        <a className="text-link" href={`#/staff/catalogue${teacher ? `?teacher=${teacher.id}` : ''}`}>
          {t(teacher ? teacherName(teacher) : TEXT.back)}
        </a>
        <a className="text-link" href={`#/courses/${course.slug}`}>
          {t(TEXT.view)}
        </a>
      </div>
      <h2>
        {t(courseTitle(course))} <LiveMark live={course.live} />
      </h2>

      <section className="panel">
        <h2>{t(TEXT.lessons)}</h2>
        {lessons.length === 0 && <p>{t(TEXT.noLesson)}</p>}
        {lessons.map((lesson) => (
          <details key={lesson.id} className="material">
            <summary>
              {n(lesson.position)}. {t(lessonTitle(lesson))} {lesson.is_free && <span className="status">{t(TEXT.isFree)}</span>}
            </summary>
            <LessonForm lesson={lesson} submit={TEXT.save} onSend={(values) => call(`/manage/lessons/${lesson.id}`, values).then(reload)} />
            {lesson.submission_id ? (
              <a className="button button--quiet" href={`#/work/${lesson.submission_id}`}>
                {t(TEXT.work)}
              </a>
            ) : (
              <Form
                submit={TEXT.work}
                onSend={async (values) => {
                  const { id } = await call(`/manage/lessons/${lesson.id}/work`, { rightsConfirmed: values.rights === 'on' })
                  window.location.hash = `#/work/${id}`
                }}
              >
                <p className="small">{t(TEXT.workHint)}</p>
                <label className="check">
                  <input type="checkbox" name="rights" required />
                  {t(TEXT.rights)}
                </label>
              </Form>
            )}
            {lesson.removable && <Action plain label={TEXT.removeLesson} onRun={() => call(`/manage/lessons/${lesson.id}/remove`, {}).then(reload)} />}
          </details>
        ))}
        <details className="material">
          <summary>{t(TEXT.addLesson)}</summary>
          <LessonForm
            key={lessons.length}
            position={(lessons.at(-1)?.position ?? 0) + 1}
            submit={TEXT.addLesson}
            onSend={(values) => call('/manage/lessons', { ...values, courseSlug: course.slug }).then(reload)}
          />
        </details>
      </section>

      <CourseStudy slug={course.slug} />

      <section className="panel">
        <h2>{t(TEXT.course)}</h2>
        <CourseForm
          course={course}
          stages={data.stages.filter((stage) => stage.teacher_id === course.teacher_id)}
          submit={TEXT.save}
          onSend={(values) => call(`/manage/courses/${course.slug}`, values).then(reload)}
        />
      </section>
    </>
  )
}

function LessonForm({ lesson, position, submit, onSend }) {
  const from = lesson && { title_my: lesson.title_my, title_en: lesson.title, title_ko: lesson.title_ko }
  return (
    <Form submit={submit} onSend={({ free, ...values }) => onSend({ ...values, isFree: free === 'on' })}>
      <Words name="title" label={TEXT.title} from={from} max={160} required />
      <NumberField name="position" label={TEXT.order} value={lesson?.position ?? position} max={999} required />
      <NumberField name="minutes" label={TEXT.minutes} value={lesson?.minutes} max={600} />
      <Check name="free" label={TEXT.free} checked={lesson?.is_free} />
      {!lesson?.submission_id && (
        <Field label={TEXT.link}>
          <input name="videoEmbed" type="url" placeholder="https://" maxLength={500} defaultValue={lesson?.video_embed ?? ''} />
        </Field>
      )}
    </Form>
  )
}
