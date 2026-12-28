import Facts from '../components/Facts'
import CourseRoom, { RoomLessons, RoomPanel, RoomRow } from '../components/dashboard/CourseRoom'
import { BookOpenIcon, NotesIcon, QuestionIcon, QuizIcon } from '../components/dashboard/DashboardIcons'
import { SHARED, categoryName, timeLeft } from '../data/catalogue'
import { L, fill, useLang } from '../lib/lang'
import Icon from '../study/Icons'
import { CourseQuestions } from './Questions'
import { PDF_NAMES } from './words'

const TEXT = {
  from: L('{time} ကနေ ဆက်ပါမယ်', 'Resume from {time}', '{time}부터 이어 듣기'),
  again: L('ပြန်ဝယ်ရန်', 'Buy again', '다시 구매하기'),
  test: L('သင်တန်းစာမေးပွဲ', 'Course test', '강좌 시험'),
  questionCount: L('မေးခွန်း {count} ခု', '{count} {count|question|questions}', '문제 {count}개'),
  first: L('ပထမအကြိမ် {score}', 'First: {score}', '첫 점수 {score}'),
  best: L('အကောင်းဆုံး {score}', 'Best: {score}', '최고 {score}'),
  running: L('ဖြေနေဆဲ', 'In progress', '응시 중'),
  passed: L('အောင်ပါတယ်', 'Passed', '합격'),
  failed: L('မအောင်သေးပါ', 'Not passed yet', '불합격'),
  untaken: L('မဖြေရသေးပါ', 'Not taken yet', '미응시'),
  takeTest: L('စာမေးပွဲ ဖြေရန်', 'Take the test', '시험 보기'),
  quizzes: L('သင်ခန်းစာ ဉာဏ်စမ်းများ', 'Lesson quizzes', '강의 퀴즈'),
  noQuizzes: L('ဒီသင်တန်းမှာ ဉာဏ်စမ်း မရှိသေးပါဘူး။', 'This course has no quizzes yet.', '이 강좌에는 아직 퀴즈가 없습니다.'),
  unsolved: L('မဖြေရသေးပါ', 'Not taken yet', '풀기 전'),
  takeQuiz: L('ဉာဏ်စမ်း ဖြေရန်', 'Take the quiz', '퀴즈 풀기'),
  retake: L('ထပ်ဖြေရန်', 'Try again', '다시 풀기'),
  book: L('သင်တန်းစာအုပ်', 'Course textbook', '강좌 교재'),
  openBook: L('စာအုပ် PDF', 'Textbook PDF', '교재 PDF'),
  noBook: L('ဒီသင်တန်းမှာ စာအုပ် မရှိသေးပါဘူး။', 'This course has no textbook yet.', '이 강좌에는 아직 교재가 없습니다.'),
  files: L('သင်ခန်းစာ စာရွက်များ', 'Lesson files', '강의별 자료'),
  noFiles: L('ဒေါင်းလုဒ်လုပ်ဖို့ စာရွက် မရှိသေးပါဘူး။', 'There are no files to download yet.', '아직 내려받을 강의 자료가 없습니다.'),
  notes: L('ကိုယ့်မှတ်စု', 'My notes', '내 노트'),
  noNotes: L(
    'မှတ်စု မရှိသေးပါဘူး။ သင်ခန်းစာကြည့်ရင်း ရေးထားတဲ့ မှတ်စုတွေက ဒီနေရာမှာ ပေါ်လာပါမယ်။',
    'You have no notes yet. Notes you write during a lesson will appear here.',
    '아직 노트가 없습니다. 강의를 들으며 쓴 노트는 여기에 모입니다.',
  ),
  questions: L('ကိုယ့်မေးခွန်းများ', 'My questions', '내 질문'),
  noQuestions: L(
    'ဒီသင်တန်းမှာ မေးထားတာ မရှိသေးပါဘူး။',
    'You haven’t asked anything in this course yet.',
    '이 강좌에 남긴 질문이 없습니다.',
  ),
  toLesson: L('သင်ခန်းစာ ကြည့်ရန်', 'Go to the lesson', '강의 들으러 가기'),
  answered: L('ဖြေပြီးပါပြီ', 'Answered', '답변 완료'),
  waiting: L('အဖြေ စောင့်နေပါတယ်', 'Waiting for an answer', '답변 대기 중'),
}

const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`

/** Inside one course: its lessons, quizzes and test, files, notes and Q&A. `reload` asks for the student's data again. */
export default function MyCourse({ course, data, part, person, reload }) {
  const { t, n } = useLang()
  const mine = (rows) => rows.filter((row) => row.slug === course.slug)
  const questions = data.questions.filter((row) => row.lesson.slug === course.slug)
  const fresh = questions.filter((row) => row.fresh).map((row) => row.id)
  const toLesson = (tab) => course.next && { href: `#/lesson/${course.next.id}?part=${tab}`, label: TEXT.toLesson }
  const views = {
    lessons: () => <Lessons course={course} />,
    quizzes: () => <Quizzes course={course} tests={mine(data.tests)} scores={mine(data.quizzes)} />,
    files: () => <Files course={course} />,
    notes: () => <Notes notes={mine(data.notes)} action={toLesson('notes')} />,
    questions: () => (course.active ? <CourseQuestions key={course.slug} course={course} fresh={fresh} onRead={reload} /> : <Questions questions={questions} />),
  }
  return (
    <CourseRoom
      base="#/learn"
      id={course.slug}
      part={part}
      title={t(course.title)}
      intro={<Facts items={[t(categoryName(course.exam)), t(course.teacher), course.active ? timeLeft(course.endsAt, { t, n }) : t(SHARED.ended)]} />}
      progress={{ done: course.done, total: course.lessons }}
      person={person}
      fresh={fresh.length}
      views={views}
    />
  )
}

function Lessons({ course: { slug, active, onSale, next, list, watchedAt } }) {
  const { t, n } = useLang()
  const lessons = list.map((lesson) => ({
    id: lesson.id,
    title: lesson.title,
    done: lesson.done,
    href: lesson.open ? `#/lesson/${lesson.id}` : null,
    facts: [lesson.minutes && fill(t(SHARED.minutes), { count: n(lesson.minutes) }), !lesson.ready && t(SHARED.soon)],
  }))
  return (
    <RoomLessons
      lessons={lessons}
      next={next && { href: `#/lesson/${next.id}`, title: next.title, note: next.seconds > 0 && fill(t(TEXT.from), { time: n(clock(next.seconds)) }), started: Boolean(watchedAt) }}
    >
      {!active && (
        <div className="dashboard__notice room-ended">
          <p>{t(SHARED.ended)}</p>
          {onSale && (
            <a className="btn btn-primary" href={`#/courses/${slug}`}>
              {t(TEXT.again)}
            </a>
          )}
        </div>
      )}
    </RoomLessons>
  )
}

function Quizzes({ course, tests: [test], scores }) {
  const { t, n } = useLang()
  const mark = (row) => n(`${row.score}/${row.total}`)
  const state = () => {
    if (test.started) return [TEXT.running, 'open']
    if (test.count === 0) return [TEXT.untaken, '']
    return test.best.passed ? [TEXT.passed, 'good'] : [TEXT.failed, 'open']
  }
  const best = (lesson) => scores.find((row) => row.id === lesson.id)
  const quizzes = course.list.filter((lesson) => lesson.quiz || best(lesson))
  return (
    <div className="dashboard__side">
      <RoomPanel title={TEXT.quizzes} empty={quizzes.length === 0 && TEXT.noQuizzes} icon={QuizIcon}>
        <ul>
          {quizzes.map((lesson) => {
            const score = best(lesson)
            return (
              <RoomRow
                key={lesson.id}
                mark={<QuizIcon />}
                look={score && 'done'}
                title={t(lesson.title)}
                href={lesson.open && lesson.quiz && `#/lesson/${lesson.id}?part=quiz`}
                state={score ? fill(t(TEXT.best), { score: mark(score) }) : t(TEXT.unsolved)}
                tone={score && 'good'}
                action={t(score ? TEXT.retake : TEXT.takeQuiz)}
              />
            )
          })}
        </ul>
      </RoomPanel>
      {test && (
        <RoomPanel title={TEXT.test}>
          <ul>
            <RoomRow
              mark={<QuizIcon />}
              look={test.best?.passed && 'done'}
              title={t(course.title)}
              href={test.open && `#/test/${course.slug}`}
              facts={[
                fill(t(TEXT.questionCount), { count: n(test.questions) }),
                test.minutes && fill(t(SHARED.minutes), { count: n(test.minutes) }),
                test.count > 0 && fill(t(TEXT.first), { score: mark(test.first) }),
                test.count > 0 && fill(t(TEXT.best), { score: mark(test.best) }),
              ]}
              state={t(state()[0])}
              tone={state()[1]}
              action={t(TEXT.takeTest)}
            />
          </ul>
        </RoomPanel>
      )}
    </div>
  )
}

function Files({ course: { slug, title, book, active, list } }) {
  const { t } = useLang()
  const lessons = active ? list.filter((lesson) => lesson.open && lesson.pdfs.length > 0) : []
  return (
    <div className="dashboard__side">
      <RoomPanel title={TEXT.book} empty={!book && (active ? TEXT.noBook : SHARED.ended)} icon={BookOpenIcon}>
        <ul>
          <RoomRow mark={<BookOpenIcon />} title={t(title)} href={`/api/courses/${slug}/book`} action={t(TEXT.openBook)} />
        </ul>
      </RoomPanel>
      {active && (
        <RoomPanel title={TEXT.files} empty={lessons.length === 0 && TEXT.noFiles}>
          <ul>
            {lessons.map((lesson) => (
              <li key={lesson.id} className="room-row">
                <span className="room-row__mark" aria-hidden="true">
                  <NotesIcon />
                </span>
                <p className="room-row__text">
                  <strong>{t(lesson.title)}</strong>
                </p>
                <div className="room-files">
                  {lesson.pdfs.map((kind) => (
                    <a key={kind} className="btn btn-secondary" href={`/api/lessons/${lesson.id}/pdf/${kind}`} target="_blank" rel="noreferrer" aria-label={`${t(PDF_NAMES[kind])}: ${t(lesson.title)}`}>
                      <Icon name="page" size={18} />
                      {t(PDF_NAMES[kind])}
                    </a>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </RoomPanel>
      )}
    </div>
  )
}

function Notes({ notes, action }) {
  const { t, date } = useLang()
  return (
    <RoomPanel title={TEXT.notes} empty={notes.length === 0 && TEXT.noNotes} action={action}>
      <ul>
        {notes.map((row) => (
          <li key={row.id} className="dashboard__note">
            <h3>{row.open ? <a href={`#/lesson/${row.id}?part=notes`}>{t(row.title)}</a> : t(row.title)}</h3>
            <p className="dashboard__own">{row.text}</p>
            <p className="dashboard__code">{date(row.at)}</p>
          </li>
        ))}
      </ul>
    </RoomPanel>
  )
}

/** After the period has ended only the student's own questions are listed. */
function Questions({ questions }) {
  const { t, date } = useLang()
  const state = (row) => (row.answers > 0 ? [TEXT.answered, 'good'] : [TEXT.waiting, 'open'])
  return (
    <RoomPanel title={TEXT.questions} empty={questions.length === 0 && TEXT.noQuestions} icon={QuestionIcon}>
      <ul>
        {questions.map((row) => (
          <RoomRow
            key={row.id}
            mark={<QuestionIcon />}
            look={row.answers > 0 && 'done'}
            title={row.text}
            facts={[t(row.lesson.title), date(row.at)]}
            state={t(state(row)[0])}
            tone={state(row)[1]}
          />
        ))}
      </ul>
    </RoomPanel>
  )
}
