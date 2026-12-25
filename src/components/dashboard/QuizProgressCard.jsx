import { ArrowRightIcon } from '../Icons'
import { QuizIcon } from './DashboardIcons'
import './QuizProgressCard.css'

export default function QuizProgressCard({ stats, onOpenQuizzes }) {
  return (
    <section
      className="dash-quiz-strip"
      aria-label="Quiz and examination progress"
    >
      <div className="dash-quiz-strip__left">
        <span className="dash-quiz-strip__icon">
          <QuizIcon size={20} />
        </span>
        <div>
          <h2 className="dash-quiz-strip__title">Quizzes &amp; Examinations</h2>
          <p className="dash-quiz-strip__summary">
            <strong>{stats.completedQuizzesCount}</strong> of{' '}
            <strong>{stats.availableCount}</strong> quizzes completed • Average
            score: <strong>{stats.averageScore}%</strong> •{' '}
            <strong>{stats.upcomingCount}</strong> upcoming exams
          </p>
        </div>
      </div>

      <button
        type="button"
        className="btn btn-primary dash-quiz-strip__btn"
        onClick={onOpenQuizzes}
      >
        Open Quizzes &amp; Exams
        <ArrowRightIcon size={15} />
      </button>
    </section>
  )
}
