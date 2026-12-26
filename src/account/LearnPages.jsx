import { useState } from 'react'
import Icon from '../study/Icons'
import { call, useAction, useApi, useSession } from '../lib/account'
import { L, useLang } from '../lib/lang'
import { ErrorNote, Loaded } from './Form'
import { courseTitle } from './words'

const TEXT = {
  mine: L('ကိုယ့်သင်တန်းများ', 'My courses', '내 강좌'),
  none: L(
    'သင်တန်း မရှိသေးပါဘူး။ ဝန်ထမ်းက သင်တန်းဖွင့်ပေးပြီးရင် ဒီနေရာမှာ ပေါ်လာပါမယ်။ အခုတော့ အခမဲ့သင်ခန်းစာကို စလေ့လာနိုင်ပါတယ်။',
    'You have no courses yet. A course appears here once our staff open it for you. Until then, try the free lesson.',
    '아직 받은 강좌가 없습니다. 직원이 강좌를 열면 여기에 나타납니다. 그동안 무료 강의를 들어 보세요.',
  ),
  free: L('အခမဲ့သင်ခန်းစာ', 'Free lesson', '무료 강의'),
  plans: L('သင်တန်းများ ကြည့်ရန်', 'See the courses', '강좌 살펴보기'),
  lessons: L('သင်ခန်းစာ', 'lessons', '강'),
  practised: L('ဉာဏ်စမ်း ဖြေပြီး', 'quizzes done', '퀴즈 완료'),
  lesson: L('သင်ခန်းစာ', 'Lesson', '강의'),
  watch: L('သင်ခန်းစာ ဗီဒီယို', 'Lesson video', '강의 영상'),
  summary: L('အနှစ်ချုပ်', 'Summary', '핵심 요약'),
  core: L('အဓိက မှတ်ရန်', 'Remember this', '이것만 기억하세요'),
  mistakes: L('မှားတတ်သောအချက်များ', 'Common mistakes', '자주 하는 실수'),
  terms: L('ဝေါဟာရများ', 'Terms', '용어'),
  files: L('ဒေါင်းလုဒ်', 'Downloads', '내려받기'),
  pdf: {
    summary: L('အနှစ်ချုပ် PDF', 'Summary PDF', '요약 PDF'),
    handout: L('သင်ခန်းစာ စာရွက် PDF', 'Handout PDF', '강의 자료 PDF'),
    workbook: L('လေ့ကျင့်ခန်းစာအုပ် PDF', 'Workbook PDF', '교재 PDF'),
  },
  quiz: L('ဉာဏ်စမ်း', 'Quiz', '퀴즈'),
  best: L('အကောင်းဆုံး ရမှတ်', 'Best score', '최고 점수'),
  check: L('အဖြေစစ်ရန်', 'Check answers', '채점하기'),
  score: L('ရမှတ်', 'Score', '점수'),
  correct: L('အဖြေမှန်', 'Correct answer', '정답'),
  retry: L('ထပ်ဖြေရန်', 'Try again', '다시 풀기'),
}

export function LearnPage() {
  const { t, n } = useLang()
  const list = useApi('/learn')
  return (
    <div className="wrap page">
      <h1>{t(TEXT.mine)}</h1>
      <Loaded from={list}>
        {({ courses }) =>
          courses.length === 0 ? (
            <>
              <p className="empty">{t(TEXT.none)}</p>
              <div className="actions">
                <a className="button" href="#/free">
                  {t(TEXT.free)}
                </a>
                <a className="button button--quiet" href="#/plans">
                  {t(TEXT.plans)}
                </a>
              </div>
            </>
          ) : (
            courses.map((course) => (
              <section key={course.slug} className="panel">
                <h2>{t(courseTitle(course))}</h2>
                <p className="small">
                  {n(course.lessons)} {t(TEXT.lessons)} | {n(course.practised)} {t(TEXT.practised)}
                </p>
                <CourseLessons slug={course.slug} />
              </section>
            ))
          )
        }
      </Loaded>
    </div>
  )
}

function CourseLessons({ slug }) {
  const list = useApi(`/courses/${slug}/lessons`)
  return (
    <Loaded from={list}>
      {({ lessons }) => (
        <ul className="rows">
          {lessons.map((lesson) => (
            <li key={lesson.id}>
              <a href={`#/lesson/${lesson.id}`}>
                <strong>{lesson.title}</strong>
                <Icon name="play" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </Loaded>
  )
}

export function LessonPage({ route }) {
  const { t } = useLang()
  const lesson = useApi(`/lessons/${route.id}`)
  return (
    <div className="wrap page">
      {!lesson.data && <h1>{t(TEXT.lesson)}</h1>}
      <Loaded from={lesson}>{(data) => <Lesson {...data} />}</Loaded>
    </div>
  )
}

function Lesson({ lesson, materials, best: saved }) {
  const { t, n } = useLang()
  const { user } = useSession()
  const [best, setBest] = useState(saved)
  // Scores are kept only for people who are signed in.
  const onScore = ({ score, total }) =>
    user && setBest((old) => (old && old.score / old.total >= score / total ? old : { score, total }))
  const find = (kind) => materials.find((item) => item.kind === kind)
  const summary = find('summary')
  const quiz = find('quiz')
  const pdfs = materials.filter((item) => item.pdf)
  return (
    <>
      <p>{t(courseTitle(lesson))}</p>
      <h1>{lesson.title}</h1>
      {lesson.video_embed ? (
        <iframe className="player" src={lesson.video_embed} title={t(TEXT.watch)} allow="fullscreen; encrypted-media; picture-in-picture" allowFullScreen />
      ) : (
        <video className="player" src={`/api/lessons/${lesson.id}/video`} controls preload="metadata" playsInline />
      )}
      <div className="work">
        <div>
          {summary && (
            <section className="panel" lang={summary.lang}>
              <h2>{t(TEXT.summary)}</h2>
              <p className="core">
                <strong>{t(TEXT.core)}</strong>
                {summary.content.coreIdea}
              </p>
              <ol className="points">
                {summary.content.keyPoints.map((item) => (
                  <li key={item.point}>
                    <h3>{item.point}</h3>
                    <p>{item.detail}</p>
                  </li>
                ))}
              </ol>
              <Pairs title={TEXT.mistakes} rows={summary.content.mistakes.map((item) => [item.wrong, item.right])} />
              <Pairs title={TEXT.terms} rows={summary.content.terms.map((item) => [item.term, item.meaning])} />
            </section>
          )}
          {quiz && (
            <section className="panel" lang={quiz.lang}>
              <h2>{t(TEXT.quiz)}</h2>
              {best && (
                <p className="small">
                  {t(TEXT.best)}: {n(`${best.score}/${best.total}`)}
                </p>
              )}
              <Quiz lessonId={lesson.id} questions={quiz.content.questions} onScore={onScore} />
            </section>
          )}
        </div>
        {pdfs.length > 0 && (
          <aside className="panel work__next">
            <h2>{t(TEXT.files)}</h2>
            <ul className="steps-list">
              {pdfs.map((item) => (
                <li key={item.kind}>
                  <a className="button button--quiet" href={`/api/lessons/${lesson.id}/pdf/${item.kind}`}>
                    {t(TEXT.pdf[item.kind])}
                  </a>
                </li>
              ))}
            </ul>
          </aside>
        )}
      </div>
    </>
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
      <ol className="quiz-list">
        {questions.map((item, i) => (
          <li key={i}>
            <fieldset disabled={busy || Boolean(result)}>
              <legend>
                {n(i + 1)}. {item.question}
              </legend>
              {item.options.map((option, position) => {
                const mark = result && (result.results[i].answer === position ? ' choice--right' : answers[i] === position ? ' choice--wrong' : '')
                return (
                  <label key={option} className={`choice${mark || ''}`}>
                    <input
                      type="radio"
                      name={`question-${i}`}
                      checked={answers[i] === position}
                      onChange={() => setAnswers(answers.map((old, at) => (at === i ? position : old)))}
                    />
                    {option}
                  </label>
                )
              })}
            </fieldset>
            {result && (
              <p className="small">
                {t(TEXT.correct)}: {item.options[result.results[i].answer]}. {result.results[i].explanation}
              </p>
            )}
          </li>
        ))}
      </ol>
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
