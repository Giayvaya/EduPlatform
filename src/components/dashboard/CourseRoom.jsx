import { L, fill, useLang } from '../../lib/lang'
import Icon from '../../study/Icons'
import Facts from '../Facts'
import { BookOpenIcon, NotesIcon, QuestionIcon, QuizIcon, VideoIcon } from './DashboardIcons'
import DashboardFrame from './DashboardFrame'
import './CourseRoom.css'

const TEXT = {
  menu: L('သင်တန်း မီနူး', 'Course menu', '강좌 메뉴'),
  back: L('ကိုယ့်သင်တန်းများ', 'My courses', '내 강좌'),
  last: L('ရပ်ထားတဲ့နေရာကနေ ဆက်ကြည့်ပါ', 'Pick up where you left off', '이어서 듣기'),
  first: L('ပထမဆုံး သင်ခန်းစာကနေ စကြည့်ပါ', 'Start with the first lesson', '첫 강의 시작하기'),
  lessons: L('သင်ခန်းစာ စာရင်း', 'Lessons', '강의 목록'),
  done: L('သင်ခန်းစာ {total} ခုထဲက {done} ခု ပြီးပါပြီ', '{done} of {total} lessons completed', '강의 {total}개 중 {done}개 완료'),
  finished: L('ပြီးပါပြီ', 'Completed', '완료'),
  noLessons: L('သင်ခန်းစာတွေကို ပြင်ဆင်နေပါတယ်။', 'The lessons are coming soon.', '강의를 준비하고 있습니다.'),
}

/** What is inside every course. */
const PARTS = {
  lessons: { icon: VideoIcon, label: L('သင်ခန်းစာများ', 'Lessons', '강의') },
  quizzes: { icon: QuizIcon, label: L('ဉာဏ်စမ်းနဲ့ စာမေးပွဲ', 'Quizzes and tests', '퀴즈와 시험') },
  files: { icon: BookOpenIcon, label: L('စာအုပ်နဲ့ စာရွက်များ', 'Textbook and files', '교재와 자료') },
  notes: { icon: NotesIcon, label: L('မှတ်စုများ', 'Notes', '노트') },
  questions: { icon: QuestionIcon, label: L('အမေးအဖြေ', 'Q&A', 'Q&A') },
}

/**
 * One course with everything that belongs to it. The menu on the left changes to the parts of the course.
 * `views` gives what each part shows; a part without a view is left out. `base` is the dashboard's address.
 * `progress` is { done, total } and stays beside the title in every part.
 */
export default function CourseRoom({ base, id, part, title, intro, progress, notice, person, fresh, views }) {
  const { t } = useLang()
  const names = Object.keys(PARTS).filter((name) => views[name])
  const active = names.includes(part) ? part : names[0]
  const items = names.map((name) => ({
    ...PARTS[name],
    id: name,
    href: `${base}/course/${id}${name === names[0] ? '' : `/${name}`}`,
    fresh: name === 'questions' ? fresh : 0,
  }))
  return (
    <DashboardFrame back={{ href: base, name: t(TEXT.back) }} title={title} intro={intro} aside={progress && <CourseProgress {...progress} />} notice={notice} sidebar={{ ...person, active, items, label: TEXT.menu }}>
      {views[active]()}
    </DashboardFrame>
  )
}

/** The room while the course is on the way: the menu and the title's place are already there. */
export function RoomLoading({ base, id, part, person, label }) {
  const views = Object.fromEntries(Object.keys(PARTS).map((name) => [name, () => <div className="dashboard__loading dashboard__loading--panel" aria-hidden="true" />]))
  return <CourseRoom base={base} id={id} part={part} person={person} title={label} views={views} />
}

export function CourseProgress({ done, total }) {
  const { t, n } = useLang()
  const percent = total ? Math.round((done / total) * 100) : 0
  return (
    <span className="course-progress">
      <span className="course-progress__text">
        <span>{fill(t(TEXT.done), { done: n(done), total: n(total) })}</span>
        <b>{n(percent)}%</b>
      </span>
      <span className="dashboard__bar" aria-hidden="true">
        <span style={{ width: `${percent}%` }} />
      </span>
    </span>
  )
}

/** The lessons, with the one to go on with above them. `next` is { href, title, note, started }. */
export function RoomLessons({ next, lessons, children }) {
  const { t, n } = useLang()
  return (
    <>
      {next && (
        <a className="resume" href={next.href}>
          <span className="resume__play" aria-hidden="true">
            <Icon name="play" size={28} />
          </span>
          <span>
            <span className="resume__label">{t(next.started ? TEXT.last : TEXT.first)}</span>
            <strong>{t(next.title)}</strong>
            {next.note && <span className="resume__note">{next.note}</span>}
          </span>
        </a>
      )}
      {children}
      <RoomPanel title={TEXT.lessons} empty={lessons.length === 0 && TEXT.noLessons} icon={VideoIcon}>
        <ol>
          {lessons.map((lesson, index) => (
            <RoomRow
              key={lesson.id}
              mark={lesson.done ? <Icon name="check" size={18} /> : n(index + 1)}
              look={lesson.done ? 'done' : next?.href === lesson.href && lesson.href ? 'next' : ''}
              title={t(lesson.title)}
              href={lesson.href}
              facts={[lesson.done && t(TEXT.finished), ...lesson.facts]}
              end={lesson.href ? <Icon name="play" size={18} /> : <Icon name="lock" size={18} />}
            />
          ))}
        </ol>
      </RoomPanel>
    </>
  )
}

/** One box: a heading and its lines. When there are none: an icon, the sentence in `empty`, and `action`, a way to go on. `only`: the page has nothing else, so its own title is enough. */
export function RoomPanel({ title, only, empty, icon: EmptyIcon = NotesIcon, action, children }) {
  const { t } = useLang()
  return (
    <section className="dashboard__panel">
      <h2 className={only ? 'sr-only' : undefined}>{t(title)}</h2>
      {empty ? (
        <div className="room-empty">
          <span aria-hidden="true">
            <EmptyIcon size={24} />
          </span>
          <p>{t(empty)}</p>
          {action && (
            <a className="btn btn-secondary" href={action.href}>
              {t(action.label)}
            </a>
          )}
        </div>
      ) : (
        children
      )}
    </section>
  )
}

/** One line. With `href` the whole line is the link, and `download` names the file it saves. `action` says what the link does. `look` colours the mark: 'done' or 'next'. */
export function RoomRow({ mark, look, title, href, download, facts = [], state, tone, action, end }) {
  // A file from the server opens beside the page, so an error there does not take the page away.
  const beside = href?.startsWith?.('/api/') && { target: '_blank', rel: 'noreferrer' }
  return (
    <li className="room-row">
      {mark && (
        <span className={`room-row__mark ${look ? `room-row__mark--${look}` : ''}`} aria-hidden="true">
          {mark}
        </span>
      )}
      <div className="room-row__text">
        <p>{href ? <a href={href} download={download} {...beside} aria-label={action && `${action}: ${title}`}>{title}</a> : title}</p>
        <p className="dashboard__code"><Facts items={facts} /></p>
      </div>
      {state && <span className={`room-row__state ${tone ? `room-row__state--${tone}` : ''}`}>{state}</span>}
      {href && action && (
        <span className="btn btn-secondary" aria-hidden="true">
          {action}
        </span>
      )}
      {end && <span className="room-row__end" aria-hidden="true">{end}</span>}
    </li>
  )
}
