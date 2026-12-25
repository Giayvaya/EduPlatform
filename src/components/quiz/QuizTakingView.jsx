import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from '../classroom/ClassroomIcons'
import { ClockMetricIcon } from '../dashboard/DashboardIcons'
import {
  clearQuizDraft,
  formatDurationSeconds,
  loadQuizDraft,
  optionValue,
  saveQuizDraft,
} from '../../data/quizzesData'
import Fill from '../Fill'
import { L, fill, useLang } from '../../lib/lang'
import './QuizTakingView.css'

const TEXT = {
  remaining: L('ကျန်ချိန် {time}', 'Remaining time {time}', '남은 시간 {time}'),
  exit: L('ထွက်မယ်', 'Exit', '나가기'),
  answered: L('မေးခွန်း {total} ခုထဲက {done} ခု ဖြေပြီး', 'Answered {done} of {total} questions', '{total}문제 중 {done}문제에 답함'),
  percent: L('{percent}% ပြီး', '{percent}% answered', '{percent}% 답함'),
  number: L('မေးခွန်း {total} ခုထဲက နံပါတ် {number}', 'Question {number} of {total}', '{total}문제 중 {number}번'),
  trueFalse: L('မှန် / မှား', 'True / False', '참 / 거짓'),
  choice: L('အဖြေရွေးရန်', 'Multiple Choice', '객관식'),
  marks: L('{count} မှတ်', '{count} marks', '{count}점'),
  options: L('မေးခွန်း {number} အတွက် အဖြေများ', 'Options for Question {number}', '{number}번 문제의 보기'),
  previous: L('ရှေ့မေးခွန်း', 'Previous', '이전'),
  next: L('နောက်မေးခွန်း', 'Next', '다음'),
  submit: L('အဖြေတင်မယ်', 'Submit Quiz', '제출하기'),
  navigator: L('မေးခွန်း နံပါတ်များ', 'Question Navigator', '문제 번호'),
  goAnswered: L('မေးခွန်း {number} သို့ - ဖြေပြီး', 'Go to question {number}, answered', '{number}번 문제로 이동, 답함'),
  goUnanswered: L('မေးခွန်း {number} သို့ - မဖြေရသေး', 'Go to question {number}, unanswered', '{number}번 문제로 이동, 답 안 함'),
  current: L('အခုမေးခွန်း', 'Current', '지금 문제'),
  answeredCount: L('ဖြေပြီး ({count})', 'Answered ({count})', '답함 ({count})'),
  unansweredCount: L('မဖြေရသေး ({count})', 'Unanswered ({count})', '답 안 함 ({count})'),
  confirm: L('အဖြေတွေကို တင်တော့မလား။', 'Submit Your Quiz?', '답을 제출할까요?'),
  confirmBody: L('မေးခွန်း {total} ခုထဲက {done} ခု ဖြေပြီးပါပြီ။', 'You have answered {done} of {total} questions.', '{total}문제 중 {done}문제에 답했습니다.'),
  confirmLeft: L('မဖြေရသေးတာ {count} ခု ကျန်ပါသေးတယ်။', 'Still unanswered: {count}.', '아직 {count}문제가 남았습니다.'),
  confirmNote: L(
    'တင်ပြီးတာနဲ့ ချက်ချင်း အမှတ်ပေးပြီး ဖြေခဲ့တဲ့ မှတ်တမ်းထဲမှာ သိမ်းထားပေးပါမယ်။',
    'Once submitted, your answers will be graded immediately and saved to your Quiz History.',
    '제출하면 바로 채점되고 응시 기록에 저장됩니다.',
  ),
  keep: L('ပြန်စစ်ဦးမယ်', 'Continue Reviewing', '더 살펴보기'),
  yes: L('တင်မယ်', 'Confirm & Submit', '제출하기'),
}

export default function QuizTakingView({ quiz, onSubmitAttempt, onExitQuiz }) {
  const { t, n } = useLang()
  const totalDurationSeconds = quiz.durationMinutes * 60
  const submittedRef = useRef(false)

  // Restore draft answers if student refreshed mid-attempt
  const [answers, setAnswers] = useState(() => {
    const draft = loadQuizDraft(quiz.id)
    return draft?.answers && typeof draft.answers === 'object'
      ? draft.answers
      : {}
  })

  const [remainingSeconds, setRemainingSeconds] = useState(() => {
    const draft = loadQuizDraft(quiz.id)
    if (
      draft &&
      typeof draft.remainingSeconds === 'number' &&
      draft.remainingSeconds > 0 &&
      draft.remainingSeconds <= totalDurationSeconds
    ) {
      return draft.remainingSeconds
    }
    return totalDurationSeconds
  })

  const [currentIndex, setCurrentIndex] = useState(0)
  const [showConfirmModal, setShowConfirmModal] = useState(false)

  // Keep latest answers & time in refs for safe auto-submit on timer expiration
  const answersRef = useRef(answers)
  const remainingRef = useRef(remainingSeconds)

  useEffect(() => {
    answersRef.current = answers
  }, [answers])

  useEffect(() => {
    remainingRef.current = remainingSeconds
  }, [remainingSeconds])

  // Persist draft in localStorage
  useEffect(() => {
    if (submittedRef.current) return
    saveQuizDraft(quiz.id, {
      answers,
      remainingSeconds,
    })
  }, [quiz.id, answers, remainingSeconds])

  const finalizeSubmission = useCallback(
    (autoSubmitted = false) => {
      if (submittedRef.current) return
      submittedRef.current = true
      clearQuizDraft(quiz.id)

      const timeTakenSeconds = Math.max(
        1,
        totalDurationSeconds - remainingRef.current,
      )

      onSubmitAttempt({
        quiz,
        answers: answersRef.current,
        timeTakenSeconds,
        autoSubmitted,
      })
    },
    [quiz, totalDurationSeconds, onSubmitAttempt],
  )

  // Countdown timer with automatic submission at 00:00
  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(intervalId)
          // Schedule finalize outside state updater to avoid React warnings
          window.setTimeout(() => finalizeSubmission(true), 0)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => window.clearInterval(intervalId)
  }, [finalizeSubmission])

  const currentQuestion = quiz.questions[currentIndex]
  const totalQuestions = quiz.questions.length
  const answeredCount = quiz.questions.filter((q) =>
    Boolean(answers[q.id]),
  ).length
  const unansweredCount = totalQuestions - answeredCount
  const progressPercent = Math.round((answeredCount / totalQuestions) * 100)
  const isLowTime = remainingSeconds <= 60

  const handleSelectOption = (questionId, optionValue) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: optionValue,
    }))
  }

  return (
    <div className="quiz-taking">
      {/* Top Exam Bar */}
      <header className="quiz-taking__topbar">
        <div className="quiz-taking__topbar-left">
          <span className="quiz-taking__course-code">{quiz.courseCode}</span>
          <h1 className="quiz-taking__title">{t(quiz.title)}</h1>
        </div>

        <div className="quiz-taking__topbar-right">
          <div
            className={`quiz-timer ${isLowTime ? 'quiz-timer--warning' : ''}`}
            role="timer"
            aria-live="off"
            aria-label={fill(t(TEXT.remaining), {
              time: n(formatDurationSeconds(remainingSeconds)),
            })}
          >
            <ClockMetricIcon size={17} />
            <span>{n(formatDurationSeconds(remainingSeconds))}</span>
          </div>

          <button
            type="button"
            className="btn btn-secondary quiz-taking__exit-btn"
            onClick={onExitQuiz}
          >
            {t(TEXT.exit)}
          </button>
        </div>
      </header>

      {/* Progress Strip */}
      <div className="quiz-taking__progress-strip">
        <div className="quiz-taking__progress-meta">
          <span>
            <Fill
              text={t(TEXT.answered)}
              values={{
                done: <strong>{n(answeredCount)}</strong>,
                total: <strong>{n(totalQuestions)}</strong>,
              }}
            />
          </span>
          <span>{fill(t(TEXT.percent), { percent: n(progressPercent) })}</span>
        </div>
        <div
          className="quiz-progress-track"
          role="progressbar"
          aria-valuenow={progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="quiz-progress-track__fill"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Main Two-Column Exam Workspace */}
      <div className="quiz-taking__grid">
        {/* Question Card */}
        <section className="quiz-question-card" aria-live="polite">
          <div className="quiz-question-card__header">
            <span className="quiz-question-card__number">
              {fill(t(TEXT.number), {
                number: n(currentIndex + 1),
                total: n(totalQuestions),
              })}
            </span>
            <div className="quiz-question-card__tags">
              <span className="quiz-question-card__type">
                {t(currentQuestion.type === 'tf' ? TEXT.trueFalse : TEXT.choice)}
              </span>
              <span className="quiz-question-card__marks">
                {fill(t(TEXT.marks), { count: n(currentQuestion.marks) })}
              </span>
            </div>
          </div>

          <h2 className="quiz-question-card__prompt">
            {t(currentQuestion.prompt)}
          </h2>

          <div
            className="quiz-options-list"
            role="radiogroup"
            aria-label={fill(t(TEXT.options), { number: n(currentIndex + 1) })}
          >
            {currentQuestion.options.map((option, optIdx) => {
              const value = optionValue(option)
              const isSelected = answers[currentQuestion.id] === value
              const letter = String.fromCharCode(65 + optIdx)

              return (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  className={`quiz-option ${
                    isSelected ? 'quiz-option--selected' : ''
                  }`}
                  onClick={() => handleSelectOption(currentQuestion.id, value)}
                >
                  <span className="quiz-option__letter">{letter}</span>
                  <span className="quiz-option__text">{t(option)}</span>
                </button>
              )
            })}
          </div>

          {/* Prev / Next / Submit Footer */}
          <div className="quiz-question-card__footer">
            <button
              type="button"
              className="btn btn-secondary"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
            >
              <ChevronLeftIcon size={16} />
              <span>{t(TEXT.previous)}</span>
            </button>

            <div className="quiz-question-card__footer-right">
              {currentIndex < totalQuestions - 1 ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() =>
                    setCurrentIndex((prev) =>
                      Math.min(totalQuestions - 1, prev + 1),
                    )
                  }
                >
                  <span>{t(TEXT.next)}</span>
                  <ChevronRightIcon size={16} />
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setShowConfirmModal(true)}
                >
                  {t(TEXT.submit)}
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Question Navigation Sidebar */}
        <aside
          className="quiz-navigator-card"
          aria-label={t(TEXT.navigator)}
        >
          <h2 className="quiz-navigator-card__title">{t(TEXT.navigator)}</h2>

          <div className="quiz-navigator-grid">
            {quiz.questions.map((question, idx) => {
              const isCurrent = idx === currentIndex
              const isAnswered = Boolean(answers[question.id])

              return (
                <button
                  key={question.id}
                  type="button"
                  className={`quiz-nav-tile ${
                    isCurrent
                      ? 'quiz-nav-tile--current'
                      : isAnswered
                        ? 'quiz-nav-tile--answered'
                        : ''
                  }`}
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={fill(t(isAnswered ? TEXT.goAnswered : TEXT.goUnanswered), {
                    number: n(idx + 1),
                  })}
                  aria-current={isCurrent ? 'step' : undefined}
                >
                  {n(idx + 1)}
                </button>
              )
            })}
          </div>

          <div className="quiz-navigator-legend">
            <div>
              <span className="legend-dot legend-dot--current" />
              <span>{t(TEXT.current)}</span>
            </div>
            <div>
              <span className="legend-dot legend-dot--answered" />
              <span>{fill(t(TEXT.answeredCount), { count: n(answeredCount) })}</span>
            </div>
            <div>
              <span className="legend-dot legend-dot--unanswered" />
              <span>{fill(t(TEXT.unansweredCount), { count: n(unansweredCount) })}</span>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-primary quiz-navigator-submit-btn"
            onClick={() => setShowConfirmModal(true)}
          >
            {t(TEXT.submit)}
          </button>
        </aside>
      </div>

      {/* Submit Confirmation Modal */}
      {showConfirmModal && (
        <div
          className="quiz-confirm__backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quiz-confirm-title"
          onClick={() => setShowConfirmModal(false)}
        >
          <div
            className="quiz-confirm__panel"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="quiz-confirm-title">{t(TEXT.confirm)}</h2>
            <p>
              <Fill
                text={t(TEXT.confirmBody)}
                values={{
                  done: <strong>{n(answeredCount)}</strong>,
                  total: <strong>{n(totalQuestions)}</strong>,
                }}
              />
              {unansweredCount > 0 && (
                <>
                  {' '}
                  <Fill
                    text={t(TEXT.confirmLeft)}
                    values={{ count: <strong>{n(unansweredCount)}</strong> }}
                  />
                </>
              )}
            </p>
            <p className="quiz-confirm__sub">{t(TEXT.confirmNote)}</p>
            <div className="quiz-confirm__actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowConfirmModal(false)}
              >
                {t(TEXT.keep)}
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => finalizeSubmission(false)}
              >
                {t(TEXT.yes)}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
