import { ArrowRightIcon } from '../Icons'
import { formatDurationSeconds } from '../../data/quizzesData'
import './QuizHistorySection.css'

export default function QuizHistorySection({ attempts, onOpenResult }) {
  // Compute improvement compared to an earlier attempt on the same quiz
  const attemptsWithDelta = attempts.map((attempt, index) => {
    const earlierAttempt = attempts
      .slice(index + 1)
      .find((item) => item.quizId === attempt.quizId)

    const delta = earlierAttempt
      ? attempt.percentage - earlierAttempt.percentage
      : null

    return { ...attempt, delta }
  })

  return (
    <section className="quiz-section" aria-labelledby="quiz-history-heading">
      <div className="quiz-section__header">
        <div>
          <h2 id="quiz-history-heading" className="quiz-section__title">
            Quiz History &amp; Improvement
          </h2>
          <p className="quiz-section__subtitle">
            Review past attempts, inspect answers, and track score growth.
          </p>
        </div>
      </div>

      {attemptsWithDelta.length > 0 ? (
        <div className="quiz-history-card">
          <ul className="quiz-history-list">
            {attemptsWithDelta.map((attempt) => (
              <li key={attempt.id} className="quiz-history-row">
                <div className="quiz-history-row__info">
                  <div className="quiz-history-row__badges">
                    <span className="quiz-history-row__code">
                      {attempt.courseCode}
                    </span>
                    <span
                      className={`quiz-history-row__status ${
                        attempt.passed
                          ? 'quiz-history-row__status--pass'
                          : 'quiz-history-row__status--fail'
                      }`}
                    >
                      {attempt.passed ? 'Passed' : 'Not Passed'}
                    </span>
                    {attempt.delta !== null && (
                      <span
                        className={`quiz-history-row__delta ${
                          attempt.delta >= 0
                            ? 'quiz-history-row__delta--up'
                            : 'quiz-history-row__delta--down'
                        }`}
                      >
                        {attempt.delta >= 0
                          ? `+${attempt.delta}% vs previous`
                          : `${attempt.delta}% vs previous`}
                      </span>
                    )}
                  </div>

                  <h3 className="quiz-history-row__title">
                    {attempt.quizTitle}
                  </h3>

                  <div className="quiz-history-row__meta">
                    <span>Completed: {attempt.completedAt}</span>
                    <span>
                      Time: {formatDurationSeconds(attempt.timeTakenSeconds)}
                    </span>
                  </div>
                </div>

                <div className="quiz-history-row__right">
                  <div className="quiz-history-row__score-box">
                    <span className="quiz-history-row__pct">
                      {attempt.percentage}%
                    </span>
                    <span className="quiz-history-row__marks">
                      {attempt.score}/{attempt.totalMarks} marks
                    </span>
                  </div>

                  <button
                    type="button"
                    className="btn quiz-history-row__btn"
                    onClick={() => onOpenResult(attempt.quizId, attempt.id)}
                  >
                    Review Answers
                    <ArrowRightIcon size={14} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="quiz-empty-state">
          <h3>No completed attempts yet</h3>
          <p>
            Start any available quiz above to record your first attempt and
            review detailed feedback here.
          </p>
        </div>
      )}
    </section>
  )
}
