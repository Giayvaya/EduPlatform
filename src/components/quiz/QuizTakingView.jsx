import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from '../classroom/ClassroomIcons'
import { ClockMetricIcon } from '../dashboard/DashboardIcons'
import {
  clearQuizDraft,
  formatDurationSeconds,
  loadQuizDraft,
  saveQuizDraft,
} from '../../data/quizzesData'
import './QuizTakingView.css'

export default function QuizTakingView({ quiz, onSubmitAttempt, onExitQuiz }) {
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
          <h1 className="quiz-taking__title">{quiz.title}</h1>
        </div>

        <div className="quiz-taking__topbar-right">
          <div
            className={`quiz-timer ${isLowTime ? 'quiz-timer--warning' : ''}`}
            role="timer"
            aria-live="off"
            aria-label={`Remaining time ${formatDurationSeconds(remainingSeconds)}`}
          >
            <ClockMetricIcon size={17} />
            <span>{formatDurationSeconds(remainingSeconds)}</span>
          </div>

          <button
            type="button"
            className="btn btn-secondary quiz-taking__exit-btn"
            onClick={onExitQuiz}
          >
            Exit
          </button>
        </div>
      </header>

      {/* Progress Strip */}
      <div className="quiz-taking__progress-strip">
        <div className="quiz-taking__progress-meta">
          <span>
            Answered <strong>{answeredCount}</strong> of{' '}
            <strong>{totalQuestions}</strong> questions
          </span>
          <span>{progressPercent}% answered</span>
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
              Question {currentIndex + 1} of {totalQuestions}
            </span>
            <div className="quiz-question-card__tags">
              <span className="quiz-question-card__type">
                {currentQuestion.type === 'tf'
                  ? 'True / False'
                  : 'Multiple Choice'}
              </span>
              <span className="quiz-question-card__marks">
                {currentQuestion.marks} marks
              </span>
            </div>
          </div>

          <h2 className="quiz-question-card__prompt">
            {currentQuestion.prompt}
          </h2>

          <div
            className="quiz-options-list"
            role="radiogroup"
            aria-label={`Options for Question ${currentIndex + 1}`}
          >
            {currentQuestion.options.map((option, optIdx) => {
              const isSelected = answers[currentQuestion.id] === option
              const letter = String.fromCharCode(65 + optIdx)

              return (
                <button
                  key={option}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  className={`quiz-option ${
                    isSelected ? 'quiz-option--selected' : ''
                  }`}
                  onClick={() => handleSelectOption(currentQuestion.id, option)}
                >
                  <span className="quiz-option__letter">{letter}</span>
                  <span className="quiz-option__text">{option}</span>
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
              <span>Previous</span>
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
                  <span>Next</span>
                  <ChevronRightIcon size={16} />
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setShowConfirmModal(true)}
                >
                  Submit Quiz
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Question Navigation Sidebar */}
        <aside
          className="quiz-navigator-card"
          aria-label="Question navigation panel"
        >
          <h2 className="quiz-navigator-card__title">Question Navigator</h2>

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
                  aria-label={`Go to question ${idx + 1}${
                    isAnswered ? ', answered' : ', unanswered'
                  }`}
                  aria-current={isCurrent ? 'step' : undefined}
                >
                  {idx + 1}
                </button>
              )
            })}
          </div>

          <div className="quiz-navigator-legend">
            <div>
              <span className="legend-dot legend-dot--current" />
              <span>Current</span>
            </div>
            <div>
              <span className="legend-dot legend-dot--answered" />
              <span>Answered ({answeredCount})</span>
            </div>
            <div>
              <span className="legend-dot legend-dot--unanswered" />
              <span>Unanswered ({unansweredCount})</span>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-primary quiz-navigator-submit-btn"
            onClick={() => setShowConfirmModal(true)}
          >
            Submit Quiz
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
            <h2 id="quiz-confirm-title">Submit Your Quiz?</h2>
            <p>
              You have answered <strong>{answeredCount}</strong> of{' '}
              <strong>{totalQuestions}</strong> questions.
              {unansweredCount > 0 && (
                <>
                  {' '}
                  You still have <strong>{unansweredCount}</strong> unanswered{' '}
                  {unansweredCount === 1 ? 'question' : 'questions'}.
                </>
              )}
            </p>
            <p className="quiz-confirm__sub">
              Once submitted, your answers will be graded immediately and saved
              to your Quiz History.
            </p>
            <div className="quiz-confirm__actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowConfirmModal(false)}
              >
                Continue Reviewing
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => finalizeSubmission(false)}
              >
                Confirm &amp; Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
