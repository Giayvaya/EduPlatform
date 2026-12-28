import { useEffect, useRef, useState } from 'react'
import LessonPlayer from '../components/LessonPlayer'
import Progress from '../components/Progress'
import { SHARED } from '../data/catalogue'
import Icon from '../study/Icons'
import { call, useAction, useApi, useSession } from '../lib/account'
import { L, fill, useLang } from '../lib/lang'
import { load, save } from '../lib/storage'
import { ErrorNote, Loaded } from './Form'
import QuestionList from './QuestionList'
import { LessonQuestions } from './Questions'
import { useWatching } from './useWatching'
import { PDF_NAMES, courseTitle, lessonTitle } from './words'

const TEXT = {
  lesson: L('သင်ခန်းစာ', 'Lesson', '강의'),
  toCourse: L('သင်တန်း အသေးစိတ် ကြည့်ရန်', 'View the course', '강좌 자세히 보기'),
  list: L('သင်ခန်းစာ စာရင်း', 'Lessons', '강의 목록'),
  before: L('အရင်သင်ခန်းစာ', 'Previous', '이전 강의'),
  after: L('နောက်သင်ခန်းစာ', 'Next', '다음 강의'),
  finish: L('ပြီးပြီလို့ မှတ်ရန်', 'Mark as completed', '학습 완료하기'),
  finished: L('ပြီးပါပြီ', 'Completed', '학습 완료'),
  locked: L('ဝယ်ပြီးမှ ကြည့်လို့ရပါမယ်', 'Unlocks when you buy the course', '구매하면 볼 수 있습니다'),
  more: L('ကျန်တဲ့သင်ခန်းစာတွေကို ဆက်ကြည့်ချင်ပါသလား။', 'Want to continue with the other lessons?', '나머지 강의도 듣고 싶으신가요?'),
  parts: L('လေ့လာစရာများ', 'Study materials', '학습 자료'),
  summary: L('အနှစ်ချုပ်', 'Summary', '핵심 요약'),
  core: L('ဒါလေးတော့ မှတ်ထားပါ', 'Remember this', '이것만은 꼭 기억하세요'),
  mistakes: L('မှားတတ်တဲ့အချက်များ', 'Common mistakes', '자주 하는 실수'),
  terms: L('ဝေါဟာရများ', 'Key terms', '핵심 용어'),
  files: L('ဒေါင်းလုဒ်', 'Downloads', '내려받기'),
  book: L('သင်တန်းစာအုပ် PDF', 'Course textbook PDF', '강좌 교재 PDF'),
  questions: L('အမေးအဖြေ', 'Q&A', 'Q&A'),
  test: L('သင်တန်းစာမေးပွဲ', 'Course test', '강좌 시험'),
  noMaterials: L('ဒီသင်ခန်းစာအတွက် လေ့လာစရာ မရှိသေးပါဘူး။', 'This lesson has no materials yet.', '이 강의에는 아직 자료가 없습니다.'),
  notes: L('မှတ်စု', 'My notes', '내 노트'),
  notesHint: L('ရေးထားတာကို အလိုအလျောက် သိမ်းပေးပါတယ်။ ကိုယ်တစ်ယောက်ပဲ မြင်ရပါတယ်။', 'Saved as you type. Only you can see it.', '입력하는 대로 저장되며 나만 볼 수 있습니다.'),
  saving: L('သိမ်းနေပါတယ်…', 'Saving…', '저장 중…'),
  saved: L('သိမ်းပြီးပါပြီ', 'Saved', '저장됨'),
  quiz: L('ဉာဏ်စမ်း', 'Quiz', '퀴즈'),
  best: L('အကောင်းဆုံး ရမှတ်', 'Best score', '최고 점수'),
  check: L('အဖြေစစ်ရန်', 'Check answers', '채점하기'),
  score: L('ရမှတ်', 'Score', '점수'),
  retry: L('ထပ်ဖြေရန်', 'Try again', '다시 풀기'),
  login: L('အကောင့်ဝင်ရန်', 'Sign in', '로그인'),
}

/** The classroom: the recording, its quiz, materials and questions, the notes and the other lessons. */
export function LessonPage({ route }) {
  const { t } = useLang()
  const { ready, user } = useSession()
  // Signing in or out changes what is open, so the lesson is loaded for the person.
  const lesson = useApi(ready ? `/lessons/${route.id}` : null, user?.id)
  const course = lesson.error?.course
  return (
    <div className="wrap page">
      {!(ready && lesson.data) && <h1>{t(TEXT.lesson)}</h1>}
      {ready && <Loaded from={lesson}>{(data) => <Lesson key={data.lesson.id} {...data} user={user} part={route.query.get('part')} onFail={lesson.reload} />}</Loaded>}
      {course && (
        <div className="actions">
          {!user && (
            <a className="button" href={`#/login?next=${encodeURIComponent(window.location.hash)}`}>
              {t(TEXT.login)}
            </a>
          )}
          <a className={user ? 'button' : 'button button--quiet'} href={`#/courses/${course}`}>
            {t(TEXT.toCourse)}
          </a>
        </div>
      )}
    </div>
  )
}

function Lesson({ lesson, materials, best, lessons, progress, note, mark, member, book, exam, user, part, onFail }) {
  const { t, n } = useLang()
  const watching = useWatching({
    lessonId: lesson.id,
    userId: user?.id,
    saved: progress,
    guarded: user?.role === 'student' && !lesson.is_free,
  })
  const at = lessons.findIndex((item) => item.id === lesson.id)
  const open = (item) => item?.open && item
  const before = open(lessons[at - 1])
  const after = open(lessons[at + 1])
  const list = lessons.map((item) => (item.id === lesson.id ? { ...item, done: watching.done } : item))
  // A lesson whose recording is not ready yet is closed for everyone, so buying would not open it.
  const locked = lessons.some((item) => item.ready && !item.open)
  return (
    <div className="class">
      <div className="class__main">
        <a className="text-link" href={`#/${lesson.owned ? 'learn/course' : 'courses'}/${lesson.course_slug}`}>
          <Icon name="back" size={18} />
          {t(courseTitle(lesson.course))}
        </a>
        <h1>{t(lessonTitle(lesson))}</h1>
        {/* When the video stops working, asking for the lesson again tells why: signed out, or no longer open. */}
        <LessonPlayer lesson={lesson} mark={mark} onFail={onFail} {...watching.player} />
        <ErrorNote error={watching.error} />
        <div className="class__bar">
          {before && (
            <a className="button button--quiet" href={`#/lesson/${before.id}`}>
              <Icon name="back" size={18} />
              {t(TEXT.before)}
            </a>
          )}
          {user && (
            <button type="button" className="button button--quiet class__done" aria-pressed={watching.done} onClick={() => watching.mark(!watching.done)}>
              <Icon name="check" size={18} />
              {t(watching.done ? TEXT.finished : TEXT.finish)}
            </button>
          )}
          {after && (
            <a className="button class__after" href={`#/lesson/${after.id}`}>
              {t(TEXT.after)}
              <Icon name="arrow" size={18} />
            </a>
          )}
        </div>
        <Parts lesson={lesson} materials={materials} best={best} note={note} user={user} member={member} book={book} part={part} />
      </div>
      <aside className="class__side" aria-label={t(TEXT.list)}>
        <h2>{t(TEXT.list)}</h2>
        {user && !locked && <Progress done={list.filter((item) => item.done).length} total={list.length} />}
        <ol>
          {list.map((item, index) => {
            const inside = (
              <>
                <b aria-hidden="true">{item.done ? <Icon name="check" size={18} /> : n(index + 1)}</b>
                <span>
                  {t(item.title)}
                  <span className="small">
                    {[
                      item.done && t(TEXT.finished),
                      item.minutes && fill(t(SHARED.minutes), { count: n(item.minutes) }),
                      !item.open && t(item.ready ? TEXT.locked : SHARED.soon),
                      item.free && locked && t(SHARED.free),
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                </span>
                {item.ready && !item.open && <Icon name="lock" size={18} />}
              </>
            )
            return (
              <li key={item.id}>
                {item.open ? (
                  <a href={`#/lesson/${item.id}`} aria-current={item.id === lesson.id ? 'page' : undefined}>
                    {inside}
                  </a>
                ) : (
                  <div>{inside}</div>
                )}
              </li>
            )
          })}
        </ol>
        {exam && (
          <a className="button button--quiet class__test" href={`#/test/${lesson.course_slug}`}>
            <Icon name="pencil" size={18} />
            {t(TEXT.test)}
          </a>
        )}
        {locked && (
          <div className="class__more">
            <p>{t(TEXT.more)}</p>
            <a className="button" href={`#/courses/${lesson.course_slug}`}>
              {t(TEXT.toCourse)}
            </a>
          </div>
        )}
      </aside>
    </div>
  )
}

/** The parts under the recording. All stay on the page, so answers and notes are not lost when the tab changes. */
function Parts({ lesson, materials, best, note, user, member, book, part }) {
  const { t } = useLang()
  const find = (kind) => materials.find((item) => item.kind === kind)
  const summary = find('summary')
  const quiz = find('quiz')
  const pdfs = materials.filter((item) => item.pdf)
  const tabs = [
    summary && { id: 'summary', name: TEXT.summary, body: <Summary {...summary} /> },
    quiz && { id: 'quiz', name: TEXT.quiz, body: <QuizPart lesson={lesson} quiz={quiz} saved={best} user={user} /> },
    (book || pdfs.length > 0) && { id: 'files', name: TEXT.files, body: <Files lesson={lesson} pdfs={pdfs} book={book} /> },
    // Loaded when it is opened, because reading the answers marks them as seen.
    member && { id: 'questions', name: TEXT.questions, later: true, body: <LessonQuestions lessonId={lesson.id} /> },
    user && { id: 'notes', name: TEXT.notes, body: <Notes lessonId={lesson.id} userId={user.id} saved={note} /> },
  ].filter(Boolean)
  const [chosen, setChosen] = useState(() => (tabs.find((tab) => tab.id === part) ?? tabs[0])?.id)
  const [opened, setOpened] = useState([chosen])
  const choose = (id) => {
    setChosen(id)
    setOpened([...opened, id])
  }
  const bar = useRef(null)
  if (tabs.length === 0) return <p className="empty">{t(TEXT.noMaterials)}</p>
  const onKey = (event) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key]
    if (!step) return
    const next = (tabs.findIndex((tab) => tab.id === chosen) + step + tabs.length) % tabs.length
    choose(tabs[next].id)
    bar.current.children[next].focus()
  }
  return (
    <div className="parts">
      <div className="parts__tabs" role="tablist" aria-label={t(TEXT.parts)} ref={bar} onKeyDown={onKey}>
        {tabs.map(({ id, name }) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`tab-${id}`}
            aria-controls={`part-${id}`}
            aria-selected={id === chosen}
            tabIndex={id === chosen ? 0 : -1}
            onClick={() => choose(id)}
          >
            {t(name)}
          </button>
        ))}
      </div>
      {tabs.map(({ id, body, later }) => (
        <div key={id} role="tabpanel" id={`part-${id}`} aria-labelledby={`tab-${id}`} hidden={id !== chosen}>
          {(!later || opened.includes(id)) && body}
        </div>
      ))}
    </div>
  )
}

function Summary({ lang, content }) {
  const { t } = useLang()
  return (
    <section lang={lang}>
      <h2>{t(TEXT.summary)}</h2>
      <p className="core">
        <strong>{t(TEXT.core)}</strong>
        {content.coreIdea}
      </p>
      <ol className="points">
        {content.keyPoints.map((item) => (
          <li key={item.point}>
            <h3>{item.point}</h3>
            <p>{item.detail}</p>
          </li>
        ))}
      </ol>
      <Pairs title={TEXT.mistakes} rows={content.mistakes.map((item) => [item.wrong, item.right])} />
      <Pairs title={TEXT.terms} rows={content.terms.map((item) => [item.term, item.meaning])} />
    </section>
  )
}

function QuizPart({ lesson, quiz, saved, user }) {
  const { t, n } = useLang()
  const [best, setBest] = useState(saved)
  // Scores are kept only for people who are signed in.
  const onScore = ({ score, total }) =>
    user && setBest((old) => (old && old.score / old.total >= score / total ? old : { score, total }))
  return (
    <section lang={quiz.lang}>
      <h2>{t(TEXT.quiz)}</h2>
      {best && (
        <p className="small">
          {t(TEXT.best)}: {n(`${best.score}/${best.total}`)}
        </p>
      )}
      <Quiz lessonId={lesson.id} questions={quiz.content.questions} onScore={onScore} />
    </section>
  )
}

function Files({ lesson, pdfs, book }) {
  const { t } = useLang()
  return (
    <section>
      <h2>{t(TEXT.files)}</h2>
      <div className="actions">
        {book && (
          <a className="button" href={`/api/courses/${lesson.course_slug}/book`} target="_blank" rel="noreferrer">
            <Icon name="book" size={18} />
            {t(TEXT.book)}
          </a>
        )}
        {pdfs.map((item) => (
          <a key={item.kind} className="button button--quiet" href={`/api/lessons/${lesson.id}/pdf/${item.kind}`} target="_blank" rel="noreferrer">
            <Icon name="page" size={18} />
            {t(PDF_NAMES[item.kind])}
          </a>
        ))}
      </div>
    </section>
  )
}

const NOTE_AFTER = 1200 // Saves when the person stops typing for this long.

/**
 * A note is kept in this browser until the server has it. `base` is what the server had when it was written,
 * and `sent` a text that was on its way:
 * when another device changed the note meanwhile, both texts stay. The server cuts the spaces around a note.
 */
const newest = (kept, saved) => {
  if (!kept || kept.text.trim() === saved) return saved
  const own = [kept.base, kept.sent].some((text) => text?.trim() === saved)
  return own || !saved ? kept.text : `${saved}\n\n${kept.text}`
}

function Notes({ lessonId, userId, saved }) {
  const { t } = useLang()
  const key = `miristudy-note-${userId}-${lessonId}`
  const [first] = useState(() => newest(load(key), saved))
  const [body, setBody] = useState(first)
  const [state, setState] = useState({ word: null, error: null })
  const waiting = useRef({ timer: null, body: first === saved ? null : first, base: saved })

  // One request after another, so an older text can never arrive last.
  const post = useRef(async () => {
    const line = waiting.current
    clearTimeout(line.timer)
    if (line.busy) return
    line.busy = true
    while (line.body !== null) {
      const text = line.body
      Object.assign(line, { body: null, sent: text })
      try {
        await call(`/lessons/${lessonId}/note`, { text }, { last: true })
        line.base = text
        save(key, line.body === null ? null : { text: line.body, base: text })
        if (line.body === null) setState({ word: TEXT.saved, error: null })
      } catch (error) {
        // Kept, so the next key or leaving the page tries again.
        line.body ??= text
        setState({ word: null, error })
        break
      }
    }
    line.busy = false
  })

  useEffect(() => {
    const send = post.current
    send() // What was left from the last visit.
    window.addEventListener('online', send)
    const onHide = () => document.visibilityState === 'hidden' && send()
    document.addEventListener('visibilitychange', onHide)
    return () => {
      window.removeEventListener('online', send)
      document.removeEventListener('visibilitychange', onHide)
      send()
    }
  }, [])

  const onChange = (event) => {
    const text = event.target.value
    setBody(text)
    setState({ word: TEXT.saving, error: null })
    save(key, { text, base: waiting.current.base, sent: waiting.current.sent })
    clearTimeout(waiting.current.timer)
    Object.assign(waiting.current, { body: text, timer: setTimeout(() => post.current(), NOTE_AFTER) })
  }

  return (
    <section>
      <h2>
        <label htmlFor="lesson-note">{t(TEXT.notes)}</label>
      </h2>
      <p className="small">{t(TEXT.notesHint)}</p>
      <textarea id="lesson-note" rows={8} maxLength={10000} value={body} onChange={onChange} />
      <p className="small" role="status">
        {state.word && t(state.word)}
      </p>
      <ErrorNote error={state.error} />
    </section>
  )
}

function Pairs({ title, rows }) {
  const { t } = useLang()
  if (rows.length === 0) return null
  return (
    <>
      <h3>{t(title)}</h3>
      <dl className="rules">
        {rows.map(([left, right]) => (
          <div key={left}>
            <dt>{left}</dt>
            <dd>{right}</dd>
          </div>
        ))}
      </dl>
    </>
  )
}

function Quiz({ lessonId, questions, onScore }) {
  const { t, n } = useLang()
  const [answers, setAnswers] = useState(() => questions.map(() => null))
  const [result, setResult] = useState(null)
  const { busy, error, run } = useAction(async () => {
    const reply = await call(`/lessons/${lessonId}/quiz`, { answers })
    setResult(reply)
    onScore(reply)
  })
  const restart = () => {
    setAnswers(questions.map(() => null))
    setResult(null)
  }
  return (
    <>
      <QuestionList questions={questions} answers={answers} onAnswer={setAnswers} marks={result?.results} disabled={busy} />
      <ErrorNote error={error} />
      {result ? (
        <div role="status">
          <p className="score">
            {t(TEXT.score)}: {n(`${result.score}/${result.total}`)}
          </p>
          <button type="button" className="button button--quiet" onClick={restart}>
            {t(TEXT.retry)}
          </button>
        </div>
      ) : (
        <button type="button" className="button" disabled={busy} onClick={() => run()}>
          {t(TEXT.check)}
        </button>
      )}
    </>
  )
}
