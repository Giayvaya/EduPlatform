import { useState } from 'react'
import { SHARED } from '../data/catalogue'
import { call, useApi } from '../lib/account'
import { L, fill, useLang } from '../lib/lang'
import { Action, Field, Form, Loaded } from './Form'
import MaterialEditor from './MaterialEditor'

const TEXT = {
  exam: L('သင်တန်းစာမေးပွဲ', 'Course test', '강좌 시험'),
  noExam: L('စာမေးပွဲ မထည့်ရသေးပါဘူး။', 'This course has no test yet.', '아직 시험이 없습니다.'),
  questions: L('မေးခွန်း {count} ခု', '{count} {count|question|questions}', '문제 {count}개'),
  pass: L('အောင်မှတ် {count}%', 'pass mark {count}%', '합격 기준 {count}%'),
  live: L('ဖော်ပြထားပါတယ်', 'On the site', '공개 중'),
  hidden: L('ဖျောက်ထားပါတယ်', 'Hidden', '숨김'),
  write: L('စာမေးပွဲ ရေးရန်', 'Write the test', '시험 만들기'),
  edit: L('စာမေးပွဲ ပြင်ရန်', 'Edit the test', '시험 수정'),
  see: L('ကျောင်းသားမြင်ရတဲ့အတိုင်း ကြည့်ရန်', 'See it as a student', '학생 화면으로 보기'),
  minutes: L('အချိန် (မိနစ်)', 'Time (minutes)', '시험 시간 (분)'),
  passPercent: L('အောင်မှတ် (%)', 'Pass mark (%)', '합격 기준 (%)'),
  upTo: L('၁ ကနေ {count} အထိ', 'From 1 to {count}', '1부터 {count}까지'),
  show: L('ဝဘ်ဆိုက်မှာ ဖော်ပြရန်', 'Show on the site', '사이트에 공개'),
  save: L('စာမေးပွဲ သိမ်းရန်', 'Save the test', '시험 저장'),
  saved: L('သိမ်းပြီးပါပြီ', 'Saved', '저장됨'),
  book: L('စာအုပ် PDF', 'Textbook PDF', '교재 PDF'),
  bookHint: L(
    'အတည်ပြုပြီးသား သင်ခန်းစာစာရွက်နဲ့ လေ့ကျင့်ခန်းတွေကို စာအုပ်တစ်အုပ်အဖြစ် စုပေးပါတယ်။ ဝယ်ထားတဲ့ ကျောင်းသားတွေ ဒေါင်းလုဒ်လုပ်လို့ရပါတယ်။',
    'Combines the approved handouts and workbooks into one textbook. Students who have the course can download it.',
    '승인한 강의 자료와 연습 문제를 한 권으로 묶습니다. 강좌를 구매한 학생이 내려받을 수 있습니다.',
  ),
  bookEmpty: L('အတည်ပြုပြီးသား သင်ခန်းစာစာရွက် ဒါမှမဟုတ် လေ့ကျင့်ခန်း မရှိသေးပါဘူး။', 'There is no approved handout or workbook yet.', '아직 승인한 강의 자료나 연습 문제가 없습니다.'),
  made: L('{date} မှာ ပြုလုပ်ထားပါတယ်', 'Created: {date}', '{date} 생성'),
  old: L('အဲဒီနောက်ပိုင်း သင်ထောက်ကူစာရွက်တွေ ပြောင်းသွားပါတယ်။ စာအုပ်ကို ပြန်လုပ်ပါ။', 'The materials have changed since then. Create the textbook again.', '그 뒤로 자료가 바뀌었습니다. 교재를 다시 만드세요.'),
  make: L('စာအုပ် ပြုလုပ်ရန်', 'Create the textbook', '교재 만들기'),
  makeAgain: L('စာအုပ် ပြန်လုပ်ရန်', 'Create the textbook again', '교재 다시 만들기'),
  open: L('စာအုပ် ဖွင့်ရန်', 'Open the textbook', '교재 열기'),
  answering: L('မေးခွန်းဖြေဆိုခွင့်', 'Answering questions', '질문 답변 권한'),
  answeringHint: L(
    'ဆရာနဲ့ စာချုပ်ချုပ်ပြီးမှ ဖွင့်ပါ။ ဖွင့်ထားရင် ဆရာက သူ့သင်တန်းတွေရဲ့ မေးခွန်းကိုပဲ ဖြေလို့ရပါတယ်။',
    'Turn this on once the teacher has a contract. They can then answer questions about their own courses only.',
    '선생님과 계약한 뒤에 켜세요. 켜면 선생님이 본인 강좌의 질문에만 답할 수 있습니다.',
  ),
  account: L('ဆရာရဲ့ အကောင့်', "The teacher's account", '선생님 계정'),
  noAccount: L('မချိတ်ရသေးပါ', 'Not connected', '연결 안 함'),
  mayAnswer: L('မေးခွန်းတွေကို ဖြေခွင့်ပေးရန်', 'Can answer questions', '질문에 답할 수 있음'),
  saveAnswering: L('သိမ်းရန်', 'Save', '저장'),
}

/** The test and the textbook of one course. */
export function CourseStudy({ slug }) {
  const study = useApi(`/manage/courses/${slug}/study`)
  return (
    <Loaded from={study}>
      {({ exam, book, canMakeBook }) => (
        <>
          <ExamPanel slug={slug} exam={exam} reload={study.reload} />
          <BookPanel slug={slug} book={book} canMake={canMakeBook} reload={study.reload} />
        </>
      )}
    </Loaded>
  )
}

function ExamPanel({ slug, exam, reload }) {
  const { t, n } = useLang()
  const [form, setForm] = useState(() => ({ minutes: exam?.minutes ?? 20, passPercent: exam?.passPercent ?? 60, live: exam?.live ?? false }))
  const [saved, setSaved] = useState(false)
  const number = (name, label, max) => (
    <Field label={label} hint={fill(t(TEXT.upTo), { count: n(max) })}>
      <input
        type="number"
        inputMode="numeric"
        min={1}
        max={max}
        value={form[name]}
        onChange={(event) => setForm({ ...form, [name]: event.target.value })}
      />
    </Field>
  )
  return (
    <section className="panel">
      <h2>
        {t(TEXT.exam)} {exam && <span className={`status ${exam.live ? 'status--published' : ''}`}>{t(exam.live ? TEXT.live : TEXT.hidden)}</span>}
      </h2>
      {exam ? (
        <>
          <p>
            {[
              fill(t(TEXT.questions), { count: n(exam.content.questions.length) }),
              fill(t(SHARED.minutes), { count: n(exam.minutes) }),
              fill(t(TEXT.pass), { count: n(exam.passPercent) }),
            ].join(' · ')}
          </p>
          <a className="text-link" href={`#/test/${slug}`}>
            {t(TEXT.see)}
          </a>
        </>
      ) : (
        <p>{t(TEXT.noExam)}</p>
      )}
      <details>
        <summary>{t(exam ? TEXT.edit : TEXT.write)}</summary>
        <div className="exam-form">
          {number('minutes', TEXT.minutes, 300)}
          {number('passPercent', TEXT.passPercent, 100)}
          <label className="check">
            <input type="checkbox" checked={form.live} onChange={(event) => setForm({ ...form, live: event.target.checked })} />
            {t(TEXT.show)}
          </label>
        </div>
        <MaterialEditor
          kind="exam"
          content={exam?.content}
          save={TEXT.save}
          onSave={async (content) => {
            setSaved(false)
            await call(`/manage/courses/${slug}/exam`, { ...form, content })
            setSaved(true)
            reload()
          }}
        />
        <p role="status">{saved && t(TEXT.saved)}</p>
      </details>
    </section>
  )
}

function BookPanel({ slug, book, canMake, reload }) {
  const { t, date } = useLang()
  return (
    <section className="panel">
      <h2>{t(TEXT.book)}</h2>
      <p>{t(TEXT.bookHint)}</p>
      {book && (
        <p>
          <strong>{fill(t(TEXT.made), { date: date(book.madeAt) })}</strong>
        </p>
      )}
      {book?.old && <p className="test__note">{t(TEXT.old)}</p>}
      {!canMake && <p>{t(TEXT.bookEmpty)}</p>}
      <div className="actions">
        {canMake && <Action label={book ? TEXT.makeAgain : TEXT.make} onRun={() => call(`/manage/courses/${slug}/book`, {}).then(reload)} />}
        {book && (
          <a className="button button--quiet" href={`/api/courses/${slug}/book`} target="_blank" rel="noreferrer">
            {t(TEXT.open)}
          </a>
        )}
      </div>
    </section>
  )
}

/** Which account belongs to this teacher, and whether it may answer students. */
export function AnsweringPanel({ teacher, accounts, reload }) {
  const { t } = useLang()
  const [may, setMay] = useState(teacher.can_answer)
  return (
    <section className="panel">
      <h2>{t(TEXT.answering)}</h2>
      <p>{t(TEXT.answeringHint)}</p>
      <Form
        submit={TEXT.saveAnswering}
        onSend={({ userId, canAnswer }) => call(`/manage/teachers/${teacher.id}/answering`, { userId, canAnswer: canAnswer === 'on' }).then(reload)}
      >
        <Field label={TEXT.account}>
          {/* Only an account can answer, so one must be chosen first. */}
          <select name="userId" defaultValue={teacher.user_id ?? ''} required={may}>
            <option value="">{t(TEXT.noAccount)}</option>
            {accounts.map((account) => (
              <option key={account.id} value={account.id}>
                {account.name} ({account.phone})
              </option>
            ))}
          </select>
        </Field>
        <label className="check">
          <input type="checkbox" name="canAnswer" checked={may} onChange={(event) => setMay(event.target.checked)} />
          {t(TEXT.mayAnswer)}
        </label>
      </Form>
    </section>
  )
}
