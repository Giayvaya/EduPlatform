import { ArrowRightIcon } from '../Icons'
import { ChevronLeftIcon } from '../classroom/ClassroomIcons'
import { formatDurationSeconds } from '../../data/quizzesData'
import './QuizResultsView.css'

export default function QuizResultsView({
  quiz,
  attempt,
  onRetakeQuiz,
  onBackToQuizzes,
  onBackToDashboard,
}) {
  return (
    <div className="quiz-results">
      <div className="quiz-results__nav-row">
        <button
          type="button"
          className="quiz-back-link"
          onClick={onBackToQuizzes}
        >
          <ChevronLeftIcon size={16} />
          <span>Back to Quiz Dashboard</span>
        </button>

        <button
          type="button"
          className="btn btn-secondary quiz-results__dash-btn"
          onClick={onBackToDashboard}
        >
          Student Dashboard
        </button>
      </div>

      {/* Results Summary Hero */}
      <section className="quiz-results-hero">
        <div className="quiz-results-hero__left">
          <div className="quiz-results-hero__badges">
            <span className="quiz-card__course-pill">{attempt.courseCode}</span>
            <span
              className={`quiz-results-status ${
                attempt.passed
                  ? 'quiz-results-status--pass'
                  : 'quiz-results-status--fail'
              }`}
            >
              {attempt.passed ? 'Passed' : 'Not Passed'}
            </span>
            {attempt.autoSubmitted && (
              <span className="quiz-results-auto-badge">
                Auto-Submitted (Time Up)
              </span>
            )}
          </div>

          <h1 className="quiz-results-hero__title">{attempt.quizTitle}</h1>
          <p className="quiz-results-hero__meta">
            Completed on {attempt.completedAt} • Passing score:{' '}
            {quiz.passingPercentage}%
          </p>
        </div>

        <div className="quiz-results-hero__score">
          <span className="quiz-results-hero__pct">{attempt.percentage}%</span>
          <span className="quiz-results-hero__marks">
            {attempt.score} / {attempt.totalMarks} marks
          </span>
        </div>
      </section>

      {/* Four Breakdown Cards */}
      <section
        className="quiz-results-metrics"
        aria-label="Attempt performance breakdown"
      >
        <div className="quiz-metric-tile quiz-metric-tile--powder">
          <span>Total Score</span>
          <strong>
            {attempt.score}/{attempt.totalMarks}
          </strong>
        </div>
        <div className="quiz-metric-tile quiz-metric-tile--sage">
          <span>Correct Answers</span>
          <strong>{attempt.correctCount}</strong>
        </div>
        <div className="quiz-metric-tile quiz-metric-tile--pink">
          <span>Incorrect / Unanswered</span>
          <strong>{attempt.incorrectCount}</strong>
        </div>
        <div className="quiz-metric-tile quiz-metric-tile--lavender">
          <span>Time Taken</span>
          <strong>{formatDurationSeconds(attempt.timeTakenSeconds)}</strong>
        </div>
      </section>

      {/* Retake Banner */}
      <div className="quiz-results-actions-bar">
        <p>
          {quiz.allowRetake
            ? 'Review each explanation below, then retake the quiz whenever you want to improve your score.'
            : 'Retakes are disabled for this single-attempt exam. Review the explanations below for your study notes.'}
        </p>

        {quiz.allowRetake && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={onRetakeQuiz}
          >
            Retake Quiz
            <ArrowRightIcon size={15} />
          </button>
        )}
      </div>

      {/* Question-by-Question Review */}
      <section
        className="quiz-review-section"
        aria-labelledby="quiz-review-heading"
      >
        <h2 id="quiz-review-heading" className="quiz-review-section__title">
          Question-by-Question Review
        </h2>

        <ol className="quiz-review-list">
          {quiz.questions.map((question, idx) => {
            const selectedAnswer = attempt.answers?.[question.id] || null
            const isCorrect = selectedAnswer === question.correctAnswer

            return (
              <li
                key={question.id}
                className={`quiz-review-card ${
                  isCorrect
                    ? 'quiz-review-card--correct'
                    : 'quiz-review-card--incorrect'
                }`}
              >
                <div className="quiz-review-card__top">
                  <span className="quiz-review-card__num">
                    Question {idx + 1}
                  </span>
                  <div className="quiz-review-card__right-tags">
                    <span
                      className={`quiz-review-card__badge ${
                        isCorrect
                          ? 'quiz-review-card__badge--correct'
                          : 'quiz-review-card__badge--incorrect'
                      }`}
                    >
                      {isCorrect ? 'Correct' : 'Incorrect'}
                    </span>
                    <span className="quiz-review-card__marks">
                      {isCorrect ? question.marks : 0}/{question.marks} marks
                    </span>
                  </div>
                </div>

                <h3 className="quiz-review-card__prompt">{question.prompt}</h3>

                <div className="quiz-review-card__answers">
                  <div className="quiz-review-answer-row">
                    <span className="quiz-review-answer-label">
                      Your Answer:
                    </span>
                    <span
                      className={
                        isCorrect
                          ? 'quiz-review-answer-val--correct'
                          : 'quiz-review-answer-val--incorrect'
                      }
                    >
                      {selectedAnswer || 'Not Answered'}
                    </span>
                  </div>

                  {!isCorrect && (
                    <div className="quiz-review-answer-row">
                      <span className="quiz-review-answer-label">
                        Correct Answer:
                      </span>
                      <span className="quiz-review-answer-val--correct">
                        {question.correctAnswer}
                      </span>
                    </div>
                  )}
                </div>

                <div className="quiz-review-card__explanation">
                  <strong>Explanation:</strong> {question.explanation}
                </div>
              </li>
            )
          })}
        </ol>
      </section>
    </div>
  )
}
