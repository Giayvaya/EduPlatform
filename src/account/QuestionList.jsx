import { L, useLang } from '../lib/lang'

const TEXT = {
  correct: L('အဖြေမှန်', 'Correct answer', '정답'),
  empty: L('မဖြေခဲ့ပါဘူး', 'Not answered', '답하지 않음'),
}

/**
 * Questions with four options each, for a quiz or a test. `answers` holds the chosen positions, or null.
 * `marks` are the right answers with their explanations, given once the answers are marked.
 */
export default function QuestionList({ questions, answers, onAnswer, marks, disabled }) {
  const { t, n } = useLang()
  return (
    <ol className="quiz-list">
      {questions.map((item, i) => (
        <li key={i}>
          <fieldset disabled={disabled || Boolean(marks)}>
            <legend>
              {n(i + 1)}. {item.question}
            </legend>
            {item.options.map((option, position) => {
              const mark = marks && (marks[i].answer === position ? ' choice--right' : answers[i] === position ? ' choice--wrong' : '')
              return (
                <label key={option} className={`choice${mark || ''}`}>
                  <input
                    type="radio"
                    name={`question-${i}`}
                    checked={answers[i] === position}
                    onChange={() => onAnswer(answers.map((old, at) => (at === i ? position : old)))}
                  />
                  {option}
                </label>
              )
            })}
          </fieldset>
          {marks && (
            <p className="small">
              {answers[i] === null && `${t(TEXT.empty)}. `}
              {t(TEXT.correct)}: {item.options[marks[i].answer]}. {marks[i].explanation}
            </p>
          )}
        </li>
      ))}
    </ol>
  )
}
