import { ArrowRightIcon, InfoIcon } from '../Icons'
import { ChevronLeftIcon } from '../classroom/ClassroomIcons'
import { getQuizTotalMarks } from '../../data/quizzesData'
import './QuizInstructionsView.css'

export default function QuizInstructionsView({
  quiz,
  previousAttempts,
  onStartQuiz,
  onReviewAttempt,
  onBack,
}) {
  const totalMarks = getQuizTotalMarks(quiz)
  const latestAttempt = previousAttempts[0] || null
  const canStart = quiz.allowRetake || previousAttempts.length === 0

  return (
    <div className="quiz-instructions">
      <button type="button" className="quiz-back-link" onClick={onBack}>
        <ChevronLeftIcon size={16} />
        <span>Back to Quiz Dashboard</span>
      </button>

      <article className="quiz-instructions-card">
        <div className="quiz-instructions-card__hero">
          <div className="quiz-instructions-card__badges">
            <span className="quiz-card__course-pill">{quiz.courseCode}</span>
            <span
              className={`quiz-card__difficulty quiz-card__difficulty--${quiz.difficulty.toLowerCase()}`}
            >
              {quiz.difficulty}
            </span>
            <span className="quiz-instructions-card__retake-tag">
              {quiz.allowRetake ? 'Retakes Allowed' : 'Single Attempt Exam'}
            </span>
          </div>

          <p className="quiz-instructions-card__course">{quiz.courseTitle}</p>
          <h1 className="quiz-instructions-card__title">{quiz.title}</h1>
        </div>

        <div className="quiz-instructions-card__body">
          {/* Key Exam Specifications */}
          <div className="quiz-specs-grid">
            <div className="quiz-spec-box quiz-spec-box--powder">
              <span className="quiz-spec-box__label">Questions</span>
              <strong className="quiz-spec-box__value">
                {quiz.questions.length}
              </strong>
            </div>
            <div className="quiz-spec-box quiz-spec-box--lavender">
              <span className="quiz-spec-box__label">Time Limit</span>
              <strong className="quiz-spec-box__value">
                {quiz.durationMinutes} min
              </strong>
            </div>
            <div className="quiz-spec-box quiz-spec-box--sage">
              <span className="quiz-spec-box__label">Total Marks</span>
              <strong className="quiz-spec-box__value">{totalMarks}</strong>
            </div>
            <div className="quiz-spec-box quiz-spec-box--peach">
              <span className="quiz-spec-box__label">Passing Score</span>
              <strong className="quiz-spec-box__value">
                {quiz.passingPercentage}%
              </strong>
            </div>
          </div>

          {/* Instructions List */}
          <div className="quiz-instructions-list-box">
            <h2>Before You Begin</h2>
            <ul>
              {quiz.instructions.map((line, index) => (
                <li key={index}>
                  <span className="quiz-instructions-num">{index + 1}</span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          {!canStart && latestAttempt && (
            <div className="quiz-instructions-notice" role="note">
              <InfoIcon size={17} />
              <p>
                You have already completed this single-attempt exam with a score
                of <strong>{latestAttempt.percentage}%</strong>. You can review
                your submitted answers below.
              </p>
            </div>
          )}

          <div className="quiz-instructions-card__footer">
            {latestAttempt && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => onReviewAttempt(latestAttempt.id)}
              >
                Review Previous Attempt ({latestAttempt.percentage}%)
              </button>
            )}

            {canStart && (
              <button
                type="button"
                className="btn btn-primary quiz-instructions-start-btn"
                onClick={onStartQuiz}
              >
                {previousAttempts.length > 0 ? 'Retake Quiz' : 'Start Quiz'}
                <ArrowRightIcon size={16} />
              </button>
            )}
          </div>
        </div>
      </article>
    </div>
  )
}
