import { useEffect, useState } from 'react'
import QuestionBoard from '../components/dashboard/QuestionBoard'
import { call, useApi, useSession } from '../lib/account'
import { L, useLang } from '../lib/lang'
import { Action, Field, Form, Loaded } from './Form'

const TEXT = {
  title: L('အမေးအဖြေ', 'Questions and answers', '질문과 답변'),
  hint: L(
    'ဒီသင်တန်းကို တက်နေတဲ့သူ အားလုံးက ကိုယ့်မေးခွန်းနဲ့ နာမည်ကို မြင်ရပါတယ်။ ဖုန်းနံပါတ်လို ကိုယ်ရေးအချက်အလက်တွေ မရေးပါနဲ့။',
    'Everyone taking this course can see your question and your name. Don’t include personal details such as your phone number.',
    '질문과 이름은 이 강좌를 듣는 모든 사람에게 공개됩니다. 전화번호 같은 개인정보는 적지 마세요.',
  ),
  yours: L('မေးချင်တာကို ရေးပါ', 'Your question', '질문 쓰기'),
  ask: L('မေးရန်', 'Ask', '질문하기'),
  none: L('မေးခွန်း မရှိသေးပါဘူး။ အရင်ဆုံး မေးကြည့်ပါ။', 'No questions yet. Be the first to ask.', '아직 질문이 없습니다. 첫 질문을 남겨 보세요.'),
  mine: L('ကိုယ့်မေးခွန်း', 'Your question', '내 질문'),
  waiting: L('အဖြေ စောင့်နေပါတယ်', 'Waiting for an answer', '답변 대기 중'),
  answered: L('ဖြေပြီးပါပြီ', 'Answered', '답변 완료'),
  answerBy: L('အဖြေ', 'Answer', '답변'),
  edit: L('ပြင်ရန်', 'Edit', '수정'),
  save: L('သိမ်းရန်', 'Save', '저장'),
  remove: L('ဖျက်ရန်', 'Delete', '삭제'),
  sure: L('ဒီမေးခွန်းကို ဖျက်မလား။', 'Delete this question?', '이 질문을 삭제할까요?'),
  keep: L('မဖျက်တော့ဘူး', 'Keep it', '취소'),
  stop: L('မပြင်တော့ဘူး', 'Cancel', '취소'),
  hidden: L('ဖျောက်ထားပါတယ်', 'Hidden', '숨김'),
  hiddenFor: L('MiriStudy က ဖျောက်ထားတာမို့ တခြားသူတွေ မမြင်ရပါဘူး။', 'MiriStudy has hidden this, so no one else can see it.', 'MiriStudy에서 숨긴 질문이라 다른 사람에게는 보이지 않습니다.'),
  hide: L('ဖျောက်ရန်', 'Hide', '숨기기'),
  show: L('ပြန်ဖော်ပြရန်', 'Show again', '다시 표시'),
  deskNone: L('မေးခွန်း မရှိသေးပါဘူး။', 'No questions yet.', '아직 질문이 없습니다.'),
  answer: L('အဖြေရေးရန်', 'Write an answer', '답변 쓰기'),
  send: L('အဖြေ တင်ရန်', 'Post the answer', '답변 등록'),
}
const COMPANY = 'MiriStudy'
const MAX = 2000

/** Clears a sent form, unless more was typed while it was on the way. */
const empty = (form, { text }) => {
  const same = new FormData(form).get('text') === text
  if (same) form.reset()
  return same
}

/** Puts the cursor behind the text of a field that has just been opened. */
const toEnd = (field) => {
  field?.focus()
  field?.setSelectionRange(field.value.length, field.value.length)
}

/** The questions of one lesson, for the people who take the course. */
export function LessonQuestions({ lessonId }) {
  const { t } = useLang()
  const { user } = useSession()
  const list = useApi(`/lessons/${lessonId}/questions`)
  const staff = ['staff', 'admin'].includes(user?.role)
  return (
    <section>
      <h2>{t(TEXT.title)}</h2>
      <Form
        submit={TEXT.ask}
        onSend={async (values, form) => {
          await call(`/lessons/${lessonId}/questions`, values)
          empty(form, values)
          list.reload()
        }}
      >
        <Field label={TEXT.yours} hint={TEXT.hint}>
          <textarea name="text" rows={3} required maxLength={MAX} />
        </Field>
      </Form>
      <Loaded from={list}>
        {({ questions }) =>
          questions.length === 0 ? (
            <p className="empty">{t(TEXT.none)}</p>
          ) : (
            <ul className="questions">
              {questions.map((item) => (
                <Question key={item.id} item={item} staff={staff} reload={list.reload}>
                  {item.mine && item.answers.length === 0 && <Own item={item} reload={list.reload} />}
                </Question>
              ))}
            </ul>
          )
        }
      </Loaded>
    </section>
  )
}

/** The Q&A of a whole course, inside the student's dashboard. `fresh` are the questions with an answer not read yet; `onRead` says that they are read now. */
export function CourseQuestions({ course, fresh, onRead }) {
  const { user } = useSession()
  const list = useApi(`/courses/${course.slug}/questions`)
  // The marks stay on this page until it is left, although the menu already counts them as read.
  const [marked] = useState(fresh)
  const read = Boolean(list.data) && fresh.length > 0
  useEffect(() => {
    if (read) onRead()
  }, [read, onRead])
  return (
    <Loaded from={list}>
      {({ questions }) => {
        const open = new Set(course.list.filter((lesson) => lesson.open).map((lesson) => lesson.id))
        const items = questions
          .map((item) => ({
            ...item,
            fresh: marked.includes(item.id) && item.answers.length > 0,
            lesson: { title: item.lesson.title, href: open.has(item.lesson.id) && `#/lesson/${item.lesson.id}?part=questions` },
          }))
          .sort((a, b) => b.fresh - a.fresh)
        return (
          <QuestionBoard
            lessons={course.list}
            first={course.next?.id}
            draft={`${user.id}-${course.slug}`}
            items={items}
            hint={TEXT.hint}
            onAsk={async (lesson, text) => {
              await call(`/lessons/${lesson}/questions`, { text })
              list.reload()
            }}
            own={(item) => item.answers.length === 0 && <Own item={item} reload={list.reload} />}
          />
        )
      }}
    </Loaded>
  )
}

/** Every question that this person may answer. Those who wait longest come first. */
export function QuestionDesk() {
  const { t } = useLang()
  const { user } = useSession()
  const list = useApi('/questions')
  const staff = user.role !== 'instructor'
  return (
    <Loaded from={list}>
      {({ questions }) =>
        questions.length === 0 ? (
          <p className="empty">{t(TEXT.deskNone)}</p>
        ) : (
          <ul className="questions">
            {questions.map((item) => (
              <Question key={item.id} item={item} staff={staff} reload={list.reload} place>
                <details>
                  <summary>{t(TEXT.answer)}</summary>
                  <Form
                    submit={TEXT.send}
                    onSend={async (values, form) => {
                      await call(`/questions/${item.id}/answer`, values)
                      if (empty(form, values)) form.closest('details').open = false
                      list.reload()
                    }}
                  >
                    <textarea name="text" rows={5} required maxLength={MAX} aria-label={t(TEXT.answer)} />
                  </Form>
                </details>
              </Question>
            ))}
          </ul>
        )
      }
    </Loaded>
  )
}

/** One question with its answers. `place`: also says which lesson it is about. */
function Question({ item, staff, reload, place = false, children }) {
  const { t, date } = useLang()
  const waiting = place ? item.waiting : item.answers.length === 0
  const hide = (kind, { id, hidden }) => (
    <Action plain label={hidden ? TEXT.show : TEXT.hide} onRun={() => call(`/${kind}/${id}/hide`, { hidden: !hidden }).then(reload)} />
  )
  return (
    <li className="question">
      {place && (
        <p className="small">
          {t(item.course)} · {staff ? <a href={`#/lesson/${item.lesson.id}?part=questions`}>{t(item.lesson.title)}</a> : t(item.lesson.title)}
        </p>
      )}
      <p className="question__head">
        <strong>{item.name}</strong>
        <span className="small">{date(item.at)}</span>
        {item.mine && <span className="status">{t(TEXT.mine)}</span>}
        {item.hidden ? (
          <span className="status status--rejected">{t(TEXT.hidden)}</span>
        ) : (
          <span className={`status ${waiting ? 'status--draft' : 'status--approved'}`}>{t(waiting ? TEXT.waiting : TEXT.answered)}</span>
        )}
      </p>
      <p className="pre">{item.text}</p>
      {item.hidden && item.mine && <p className="small">{t(TEXT.hiddenFor)}</p>}
      {item.answers.map((answer) => (
        <div key={answer.id} className="question__answer">
          <p className="question__head">
            <strong>
              {t(TEXT.answerBy)} · {answer.name ? t(answer.name) : COMPANY}
            </strong>
            <span className="small">{date(answer.at)}</span>
            {answer.hidden && <span className="status status--rejected">{t(TEXT.hidden)}</span>}
          </p>
          <p className="pre">{answer.text}</p>
          {staff && hide('answers', answer)}
        </div>
      ))}
      {children}
      {staff && hide('questions', item)}
    </li>
  )
}

/** The student can change or delete a question until somebody answers it. */
function Own({ item, reload }) {
  const { t } = useLang()
  const [doing, setDoing] = useState(null)
  const close = () => setDoing(null)
  // Somebody may have answered meanwhile. Then the list is shown again, with the answer.
  const change = async (path, values) => {
    try {
      await call(`/questions/${item.id}${path}`, values)
    } catch (error) {
      if (error.code !== 'question_answered') throw error
    }
    reload()
  }
  if (doing === 'edit') {
    return (
      <Form
        submit={TEXT.save}
        onSend={async (values) => {
          await change('', values)
          close()
        }}
        beside={
          <button type="button" className="button button--quiet" onClick={close}>
            {t(TEXT.stop)}
          </button>
        }
      >
        <textarea ref={toEnd} name="text" rows={4} required maxLength={MAX} defaultValue={item.text} aria-label={t(TEXT.mine)} />
      </Form>
    )
  }
  if (doing === 'remove') {
    return (
      <div role="alert">
        <p>{t(TEXT.sure)}</p>
        <div className="actions">
          <Action label={TEXT.remove} onRun={() => change('/remove', {})} />
          <button type="button" className="button button--quiet" onClick={close}>
            {t(TEXT.keep)}
          </button>
        </div>
      </div>
    )
  }
  return (
    <div className="actions">
      <button type="button" className="button button--quiet" onClick={() => setDoing('edit')}>
        {t(TEXT.edit)}
      </button>
      <button type="button" className="button button--quiet" onClick={() => setDoing('remove')}>
        {t(TEXT.remove)}
      </button>
    </div>
  )
}
