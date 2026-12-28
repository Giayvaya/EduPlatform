import { useEffect, useId, useRef, useState } from 'react'
import { ErrorNote } from '../../account/Form'
import { useAction } from '../../lib/account'
import { L, fill, useLang } from '../../lib/lang'
import { load, save } from '../../lib/storage'
import { QuestionIcon } from './DashboardIcons'
import './QuestionBoard.css'

const TEXT = {
  ask: L('မေးခွန်းမေးရန်', 'Ask a question', '질문하기'),
  lesson: L('ဘယ်သင်ခန်းစာအကြောင်းလဲ', 'Which lesson is this about?', '어떤 강의에 대한 질문인가요?'),
  text: L('မေးချင်တာကို ရေးပါ', 'Your question', '질문 내용'),
  send: L('မေးခွန်း တင်ရန်', 'Post the question', '질문 등록'),
  wait: L('ခဏစောင့်ပါ…', 'Please wait…', '잠시만 기다리세요…'),
  sent: L('မေးခွန်း တင်ပြီးပါပြီ။', 'Your question has been posted.', '질문이 등록되었습니다.'),
  list: L('အမေးအဖြေများ', 'Questions and answers', '질문과 답변'),
  filter: L('ကြည့်မယ့် မေးခွန်းကို ရွေးရန်', 'Which questions to show', '볼 질문 고르기'),
  all: L('အားလုံး {count}', 'All {count}', '전체 {count}'),
  mine: L('ကိုယ့်မေးခွန်း {count}', 'Mine {count}', '내 질문 {count}'),
  own: L('ကိုယ့်မေးခွန်း', 'Your question', '내 질문'),
  none: L('ဒီသင်တန်းမှာ မေးခွန်း မရှိသေးပါဘူး။ အရင်ဆုံး မေးကြည့်ပါ။', 'This course has no questions yet. Be the first to ask.', '이 강좌에는 아직 질문이 없습니다. 첫 질문을 남겨 보세요.'),
  noLessons: L('သင်ခန်းစာတွေ တင်ပြီးရင် ဒီနေရာမှာ မေးလို့ရပါမယ်။', 'You can ask questions here once the first lesson is available.', '첫 강의가 올라오면 여기서 질문할 수 있습니다.'),
  noneMine: L('ကိုယ်တိုင် မေးထားတာ မရှိသေးပါဘူး။', 'You haven’t asked anything yet.', '아직 남긴 질문이 없습니다.'),
  fresh: L('အဖြေအသစ်', 'New answer', '새 답변'),
  waiting: L('အဖြေ စောင့်နေပါတယ်', 'Waiting for an answer', '답변 대기 중'),
  answered: L('ဖြေပြီးပါပြီ', 'Answered', '답변 완료'),
  hidden: L('ဖျောက်ထားပါတယ်', 'Hidden', '숨김'),
  hiddenFor: L('MiriStudy က ဖျောက်ထားတာမို့ တခြားသူတွေ မမြင်ရပါဘူး။', 'MiriStudy has hidden this, so no one else can see it.', 'MiriStudy에서 숨긴 질문이라 다른 사람에게는 보이지 않습니다.'),
  answerBy: L('အဖြေ', 'Answer', '답변'),
}
const COMPANY = 'MiriStudy'
const MAX = 2000

const stateOf = (item) => {
  if (item.hidden) return [TEXT.hidden, 'hidden']
  if (item.fresh) return [TEXT.fresh, 'new']
  return item.answers.length > 0 ? [TEXT.answered, 'good'] : [TEXT.waiting, 'open']
}

/**
 * The Q&A of one course: a form on top, then every question with its answers.
 * `lessons` are the ones a question can be about, and `first` is the one chosen at the start.
 * `draft` names what is typed but not sent, which stays until the tab is closed.
 * `items`: { id, name, text, at, mine, hidden, fresh, lesson: { title, href }, answers: [{ id, name, text, at }] }.
 * `own` gives what the student can do with a question of their own.
 */
export default function QuestionBoard({ lessons, first, draft, items, hint, onAsk, own }) {
  const { t, n, date } = useLang()
  const [onlyMine, setOnlyMine] = useState(false)
  const [sent, setSent] = useState(false)
  const heading = useRef(null)
  const mine = items.filter((item) => item.mine)
  const shown = onlyMine ? mine : items
  // The button of a deleted question is gone, so the focus goes to the list.
  const before = useRef(mine.length)
  useEffect(() => {
    if (mine.length < before.current) heading.current.focus()
    before.current = mine.length
  }, [mine.length])
  return (
    <div className="dashboard__side">
      {lessons.length > 0 && <AskForm key={draft} lessons={lessons} first={first} draft={draft} hint={hint} onAsk={onAsk} sent={sent} setSent={setSent} />}
      {/* "Posted" is old news as soon as something is done in the list. */}
      <section className="dashboard__panel" onClick={() => setSent(false)}>
        <div className="qna__head">
          <h2 ref={heading} tabIndex={-1}>
            {t(TEXT.list)}
          </h2>
          <div className="qna__filters" role="group" aria-label={t(TEXT.filter)}>
            {[[TEXT.all, false, items], [TEXT.mine, true, mine]].map(([label, value, list]) => (
              <button key={label.en} type="button" className="dashboard__filter" aria-pressed={onlyMine === value} onClick={() => setOnlyMine(value)}>
                {fill(t(label), { count: n(list.length) })}
              </button>
            ))}
          </div>
        </div>
        {shown.length === 0 ? (
          <div className="room-empty">
            <span aria-hidden="true">
              <QuestionIcon size={24} />
            </span>
            <p>{t(lessons.length === 0 ? TEXT.noLessons : onlyMine ? TEXT.noneMine : TEXT.none)}</p>
          </div>
        ) : (
          <ul>
            {shown.map((item) => {
              const [state, tone] = stateOf(item)
              return (
                <li key={item.id} className="qna">
                  <p className="qna__meta">
                    <strong>{item.name}</strong>
                    {item.mine && <span className="qna__own">{t(TEXT.own)}</span>}
                    <span>{date(item.at)}</span>
                    <span className={`room-row__state room-row__state--${tone}`}>{t(state)}</span>
                  </p>
                  <p className="qna__text">{t(item.text)}</p>
                  <p className="qna__lesson">{item.lesson.href ? <a href={item.lesson.href}>{t(item.lesson.title)}</a> : t(item.lesson.title)}</p>
                  {item.hidden && <p className="qna__meta">{t(TEXT.hiddenFor)}</p>}
                  {item.answers.map((answer) => (
                    <div key={answer.id} className="qna__answer">
                      <p className="qna__meta">
                        <strong>
                          {t(TEXT.answerBy)} · {answer.name ? t(answer.name) : COMPANY}
                        </strong>
                        <span>{date(answer.at)}</span>
                      </p>
                      <p className="qna__text">{t(answer.text)}</p>
                    </div>
                  ))}
                  {item.mine && own?.(item)}
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}

function AskForm({ lessons, first, draft, hint, onAsk, sent, setSent }) {
  const { t, n } = useLang()
  const id = useId()
  const key = `miristudy-question-${draft}`
  const [kept] = useState(() => load(key, { visit: true }))
  const [text, setText] = useState(kept?.text ?? '')
  const [lesson, setLesson] = useState(() => [kept?.lesson, first].find((id) => lessons.some((item) => item.id === id)) ?? lessons[0].id)
  useEffect(() => save(key, text ? { text, lesson } : null, { visit: true }), [key, text, lesson])
  const { busy, error, run } = useAction(async () => {
    await onAsk(lesson, text.trim())
    // The lesson stays chosen, for a second question about it. So does what was typed while this one was on the way.
    setText((now) => (now === text ? '' : now))
    setSent(true)
  })
  return (
    <section className="dashboard__panel">
      <h2>{t(TEXT.ask)}</h2>
      <form
        className="qna-form"
        onSubmit={(event) => {
          event.preventDefault()
          const form = event.currentTarget
          setSent(false)
          // Spaces alone are not a question. The browser then says that the field is empty.
          if (!text.trim()) {
            form.elements.text.value = ''
            setText('')
          }
          if (form.reportValidity()) run()
        }}
      >
        <label htmlFor={`${id}-lesson`}>{t(TEXT.lesson)}</label>
        <select id={`${id}-lesson`} name="lesson" value={lesson} onChange={(event) => setLesson(event.target.value)}>
          {lessons.map((lesson, index) => (
            <option key={lesson.id} value={lesson.id}>
              {n(index + 1)}. {t(lesson.title)}
            </option>
          ))}
        </select>
        <label htmlFor={`${id}-text`}>{t(TEXT.text)}</label>
        <textarea
          id={`${id}-text`}
          name="text"
          rows={3}
          required
          maxLength={MAX}
          value={text}
          onChange={(event) => setText(event.target.value)}
          aria-describedby={`${id}-hint`}
        />
        <p id={`${id}-hint`} className="dashboard__code">
          {t(hint)}
        </p>
        <ErrorNote error={error} />
        <div className="qna-form__end">
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {t(busy ? TEXT.wait : TEXT.send)}
          </button>
          <p role="status">{sent && t(TEXT.sent)}</p>
        </div>
      </form>
    </section>
  )
}
