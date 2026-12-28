import { useState } from 'react'
import { useAction } from '../lib/account'
import { L, useLang } from '../lib/lang'
import { ErrorNote } from './Form'

const LABELS = {
  title: L('ခေါင်းစဉ်', 'Title', '제목'),
  coreIdea: L('အဓိက မှတ်ရန်', 'Core idea', '핵심 한 줄'),
  keyPoints: L('အရေးကြီးအချက်များ (၃–၇ ခု)', 'Key points (3–7)', '핵심 내용 (3~7개)'),
  point: L('အချက်', 'Point', '내용'),
  detail: L('ရှင်းလင်းချက်', 'Detail', '설명'),
  mistakes: L('မှားတတ်တဲ့အချက်များ', 'Common mistakes', '자주 하는 실수'),
  wrong: L('အမှား', 'Mistake', '실수'),
  right: L('အမှန်', 'Correction', '바른 내용'),
  terms: L('ဝေါဟာရများ', 'Terms', '용어'),
  term: L('စကားလုံး', 'Term', '용어'),
  meaning: L('အဓိပ္ပာယ်', 'Meaning', '뜻'),
  goals: L('သင်ယူရမယ့်အချက်များ', 'Goals', '학습 목표'),
  sections: L('အပိုင်းများ', 'Sections', '단원'),
  heading: L('ခေါင်းစဉ်ခွဲ', 'Heading', '소제목'),
  body: L('ရှင်းလင်းချက်', 'Explanation', '설명'),
  examples: L('ဥပမာများ', 'Examples', '예시'),
  text: L('ဥပမာ', 'Example', '예시'),
  note: L('ဥပမာရဲ့ ရှင်းလင်းချက်', 'What it shows', '예시 설명'),
  intro: L('နိဒါန်း', 'Introduction', '소개'),
  units: L('အခန်းများ', 'Units', '단원'),
  explanation: L('ရှင်းလင်းချက်', 'Explanation', '설명'),
  exampleProblem: L('နမူနာ မေးခွန်း', 'Worked example', '예제'),
  exampleSolution: L('ဖြေရှင်းပုံ', 'Solution', '풀이'),
  exercises: L('လေ့ကျင့်ခန်းများ', 'Exercises', '연습 문제'),
  question: L('မေးခွန်း', 'Question', '문제'),
  questions: L('မေးခွန်းများ (၅–၁၀ ခု)', 'Questions (5–10)', '문제 (5~10개)'),
  examQuestions: L('မေးခွန်းများ (၅–၅၀ ခု)', 'Questions (5–50)', '문제 (5~50개)'),
  options: L('ရွေးစရာ ၄ ခု', 'Four options', '보기 4개'),
  answer: L('အဖြေ', 'Answer', '정답'),
  evidence: L('သင်ခန်းစာစာသားထဲက အထောက်အထား', 'Proof from the transcript', '강의 내용 속 근거'),
  reviewNotes: L('စစ်ဆေးသူအတွက် မှတ်ချက် (ကျောင်းသား မမြင်ရပါ)', 'Reviewer notes (students do not see these)', '검토 메모 (학생에게 안 보임)'),
}

const TEXT = {
  add: L('ထပ်ထည့်ရန်', 'Add', '추가'),
  remove: L('ဖယ်ရန်', 'Remove', '삭제'),
  save: L('မူကြမ်းအသစ်အဖြစ် သိမ်းရန်', 'Save as a new draft', '새 초안으로 저장'),
}

const times = (count, make) => Array.from({ length: count }, make)
const exercise = () => ({ question: '', answer: '' })
const examQuestion = () => ({ question: '', options: ['', '', '', ''], answer: 0, explanation: '' })
const quizQuestion = () => ({ ...examQuestion(), evidence: '' })

// The database does not keep the order of fields, so the screen sets it.
const ORDER = [
  'title', 'intro', 'coreIdea', 'keyPoints', 'point', 'detail', 'mistakes', 'wrong', 'right', 'terms', 'term', 'meaning',
  'goals', 'sections', 'units', 'heading', 'body', 'examples', 'text', 'note', 'questions', 'question', 'options', 'answer',
  'explanation', 'evidence', 'exampleProblem', 'exampleSolution', 'exercises', 'reviewNotes',
]

// What "Add" puts into each list.
const NEW_ITEM = {
  keyPoints: () => ({ point: '', detail: '' }),
  mistakes: () => ({ wrong: '', right: '' }),
  terms: () => ({ term: '', meaning: '' }),
  goals: () => '',
  sections: () => ({ heading: '', body: '', examples: [] }),
  examples: () => ({ text: '', note: '' }),
  units: () => ({ heading: '', explanation: '', exampleProblem: '', exampleSolution: '', exercises: times(3, exercise) }),
  exercises: exercise,
  questions: quizQuestion,
  examQuestions: examQuestion,
  reviewNotes: () => '',
}

const EMPTY = {
  summary: () => ({ title: '', coreIdea: '', keyPoints: times(3, NEW_ITEM.keyPoints), mistakes: [], terms: [], reviewNotes: [] }),
  handout: () => ({ title: '', goals: [''], sections: [NEW_ITEM.sections()], reviewNotes: [] }),
  workbook: () => ({ title: '', intro: '', units: [NEW_ITEM.units()], reviewNotes: [] }),
  quiz: () => ({ title: '', questions: times(5, quizQuestion), reviewNotes: [] }),
  exam: () => ({ title: '', questions: times(5, examQuestion) }),
}

/** Edits any material. Fields follow the shape of the content itself. */
export default function MaterialEditor({ kind, content, readOnly, onSave, save = TEXT.save }) {
  const { t } = useLang()
  const [value, setValue] = useState(() => content ?? EMPTY[kind]())
  const { busy, error, run } = useAction(() => onSave(value))
  return (
    <div className="editor">
      <fieldset disabled={readOnly || busy}>
        <Node name={kind} value={value} onChange={setValue} />
      </fieldset>
      {error?.problems && (
        <ul className="small" lang="en">
          {error.problems.map((problem) => (
            <li key={problem}>{problem}</li>
          ))}
        </ul>
      )}
      <ErrorNote error={error} />
      {!readOnly && (
        <button type="button" className="button" disabled={busy} onClick={() => run()}>
          {t(save)}
        </button>
      )}
    </div>
  )
}

function Node({ name, label, value, onChange }) {
  const { t, n } = useLang()
  if (typeof value === 'string') {
    const long = value.length > 60 || ['body', 'explanation', 'detail', 'intro', 'exampleProblem', 'exampleSolution', 'evidence', 'coreIdea'].includes(name)
    return (
      <label className="form__field">
        <span className="form__label">{label ?? t(LABELS[name])}</span>
        <textarea rows={long ? Math.min(10, 2 + Math.ceil(value.length / 90)) : 1} value={value} onChange={(event) => onChange(event.target.value)} />
      </label>
    )
  }
  if (typeof value === 'number') {
    return (
      <label className="form__field">
        <span className="form__label">{t(LABELS[name])}</span>
        <select value={value} onChange={(event) => onChange(Number(event.target.value))}>
          {[0, 1, 2, 3].map((option) => (
            <option key={option} value={option}>
              {n(option + 1)}
            </option>
          ))}
        </select>
      </label>
    )
  }
  if (Array.isArray(value)) {
    const fixed = name === 'options'
    const replace = (position, item) => onChange(value.map((old, i) => (i === position ? item : old)))
    return (
      <fieldset className="editor__list">
        <legend>{t(LABELS[name])}</legend>
        {value.map((item, position) => (
          // Items have no identity of their own, so their position is the key.
          <div key={position} className="editor__item">
            <Node name={name} label={n(position + 1)} value={item} onChange={(next) => replace(position, next)} />
            {!fixed && (
              <button type="button" className="text-link editor__remove" onClick={() => onChange(value.filter((_, i) => i !== position))}>
                {t(TEXT.remove)}
              </button>
            )}
          </div>
        ))}
        {!fixed && (
          <button type="button" className="text-link" onClick={() => onChange([...value, NEW_ITEM[name]()])}>
            + {t(TEXT.add)}
          </button>
        )}
      </fieldset>
    )
  }
  return (
    <>
      {label && <p className="editor__number">{label}</p>}
      {ORDER.filter((key) => key in value).map((key) => (
        <Node key={key} name={name === 'exam' && key === 'questions' ? 'examQuestions' : key} value={value[key]} onChange={(next) => onChange({ ...value, [key]: next })} />
      ))}
    </>
  )
}
