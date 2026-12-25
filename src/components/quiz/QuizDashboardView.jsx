import { useMemo, useState } from 'react'
import { ArrowRightIcon, SearchIcon } from '../Icons'
import {
  CalendarIcon,
  CheckCircleIcon,
  ClockMetricIcon,
  QuizIcon,
  TrophyIcon,
} from '../dashboard/DashboardIcons'
import {
  computeQuizSummaryStats,
  DEMO_QUIZZES,
  getQuizTotalMarks,
  UPCOMING_EXAMS,
} from '../../data/quizzesData'
import QuizHistorySection from './QuizHistorySection'
import './QuizDashboardView.css'

export default function QuizDashboardView({
  attempts,
  onOpenInstructions,
  onOpenResult,
  onBackToDashboard,
  onGoToCourses,
}) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCourse, setSelectedCourse] = useState('All')
  const [selectedStatus, setSelectedStatus] = useState('All')

  const stats = useMemo(() => computeQuizSummaryStats(attempts), [attempts])

  const courseOptions = useMemo(() => {
    const unique = [...new Set(DEMO_QUIZZES.map((q) => q.courseCode))]
    return ['All', ...unique]
  }, [])

  // Enrich each quiz with attempt status & best score
  const quizzesWithStatus = useMemo(() => {
    return DEMO_QUIZZES.map((quiz) => {
      const quizAttempts = attempts.filter((a) => a.quizId === quiz.id)
      const latestAttempt = quizAttempts[0] || null
      const bestPercentage =
        quizAttempts.length > 0
          ? Math.max(...quizAttempts.map((a) => a.percentage))
          : null
      const hasPassed = quizAttempts.some((a) => a.passed)
      const status =
        quizAttempts.length === 0
          ? 'Not Started'
          : hasPassed
            ? 'Passed'
            : 'Needs Review'

      return {
        ...quiz,
        totalMarks: getQuizTotalMarks(quiz),
        attemptCount: quizAttempts.length,
        latestAttempt,
        bestPercentage,
        status,
      }
    })
  }, [attempts])

  const filteredQuizzes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return quizzesWithStatus.filter((quiz) => {
      const matchesSearch =
        !q ||
        quiz.title.toLowerCase().includes(q) ||
        quiz.courseTitle.toLowerCase().includes(q) ||
        quiz.courseCode.toLowerCase().includes(q)

      const matchesCourse =
        selectedCourse === 'All' || quiz.courseCode === selectedCourse

      const matchesStatus =
        selectedStatus === 'All' ||
        (selectedStatus === 'Completed'
          ? quiz.attemptCount > 0
          : quiz.status === selectedStatus)

      return matchesSearch && matchesCourse && matchesStatus
    })
  }, [quizzesWithStatus, searchQuery, selectedCourse, selectedStatus])

  const hasActiveFilters = Boolean(
    searchQuery.trim() || selectedCourse !== 'All' || selectedStatus !== 'All',
  )

  const handleClearFilters = () => {
    setSearchQuery('')
    setSelectedCourse('All')
    setSelectedStatus('All')
  }

  return (
    <div className="quiz-dashboard">
      {/* Welcome Header Banner */}
      <section className="quiz-welcome">
        <div className="quiz-welcome__content">
          <div className="quiz-welcome__badges">
            <span className="quiz-welcome__eyebrow">Quizzes &amp; Exams</span>
            <span className="quiz-welcome__demo-pill">Demo Assessment Center</span>
          </div>
          <h1 className="quiz-welcome__title">
            Assessments &amp; Examination Center
          </h1>
          <p className="quiz-welcome__subtitle">
            Test your understanding across Korean, IELTS, and GED/IGCSE courses,
            review detailed explanations, and track your score improvement over
            time.
          </p>
        </div>

        <div className="quiz-welcome__actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onGoToCourses}
          >
            Course Catalog
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={onBackToDashboard}
          >
            Back to Dashboard
          </button>
        </div>
      </section>

      {/* Four Pastel Overview Cards */}
      <section className="quiz-stats-grid" aria-label="Quiz overview statistics">
        <article className="quiz-stat-card quiz-stat-card--powder">
          <div className="quiz-stat-card__top">
            <span>Available Quizzes</span>
            <span className="quiz-stat-card__icon">
              <QuizIcon size={18} />
            </span>
          </div>
          <div className="quiz-stat-card__value">{stats.availableCount}</div>
          <p className="quiz-stat-card__detail">Across enrolled courses</p>
        </article>

        <article className="quiz-stat-card quiz-stat-card--sage">
          <div className="quiz-stat-card__top">
            <span>Completed Quizzes</span>
            <span className="quiz-stat-card__icon">
              <CheckCircleIcon size={18} />
            </span>
          </div>
          <div className="quiz-stat-card__value">
            {stats.completedQuizzesCount}
          </div>
          <p className="quiz-stat-card__detail">
            {stats.totalAttemptsCount} total{' '}
            {stats.totalAttemptsCount === 1 ? 'attempt' : 'attempts'}
          </p>
        </article>

        <article className="quiz-stat-card quiz-stat-card--lavender">
          <div className="quiz-stat-card__top">
            <span>Average Score</span>
            <span className="quiz-stat-card__icon">
              <TrophyIcon size={18} />
            </span>
          </div>
          <div className="quiz-stat-card__value">{stats.averageScore}%</div>
          <p className="quiz-stat-card__detail">Across submitted attempts</p>
        </article>

        <article className="quiz-stat-card quiz-stat-card--peach">
          <div className="quiz-stat-card__top">
            <span>Upcoming Exams</span>
            <span className="quiz-stat-card__icon">
              <CalendarIcon size={18} />
            </span>
          </div>
          <div className="quiz-stat-card__value">{stats.upcomingCount}</div>
          <p className="quiz-stat-card__detail">Scheduled demo windows</p>
        </article>
      </section>

      {/* Upcoming Examinations Strip */}
      <section className="quiz-section" aria-labelledby="upcoming-exams-heading">
        <div className="quiz-section__header">
          <div>
            <h2 id="upcoming-exams-heading" className="quiz-section__title">
              Upcoming Examinations
            </h2>
            <p className="quiz-section__subtitle">
              Scheduled demo exams you can preview or begin when ready.
            </p>
          </div>
        </div>

        <div className="upcoming-exams-grid">
          {UPCOMING_EXAMS.map((exam, idx) => (
            <article
              key={exam.id}
              className={`upcoming-exam-card ${
                idx % 2 === 0
                  ? 'upcoming-exam-card--powder'
                  : 'upcoming-exam-card--lavender'
              }`}
            >
              <div className="upcoming-exam-card__info">
                <span className="upcoming-exam-card__code">
                  {exam.courseCode}
                </span>
                <h3>{exam.title}</h3>
                <div className="upcoming-exam-card__meta">
                  <span>
                    <CalendarIcon size={14} /> {exam.date} • {exam.time}
                  </span>
                  <span>
                    <ClockMetricIcon size={14} /> {exam.duration}
                  </span>
                </div>
              </div>

              <button
                type="button"
                className="btn btn-primary upcoming-exam-card__btn"
                onClick={() => onOpenInstructions(exam.quizId)}
              >
                View Details
                <ArrowRightIcon size={15} />
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* Available Quizzes Filter & Grid */}
      <section className="quiz-section" aria-labelledby="available-quizzes-heading">
        <div className="quiz-section__header">
          <div>
            <h2 id="available-quizzes-heading" className="quiz-section__title">
              Available Quizzes &amp; Tests
            </h2>
            <p className="quiz-section__subtitle">
              Search or filter assessments by course and completion status.
            </p>
          </div>
        </div>

        <div className="quiz-filter-bar">
          <div className="quiz-filter-bar__search-row">
            <div className="quiz-filter-bar__search-wrap">
              <span className="quiz-filter-bar__search-icon">
                <SearchIcon size={17} />
              </span>
              <input
                type="search"
                className="quiz-filter-bar__input"
                placeholder="Search quizzes by title or course..."
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                aria-label="Search quizzes"
              />
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleClearFilters}
              >
                Clear Filters
              </button>
            )}
          </div>

          <div className="quiz-filter-bar__groups">
            <div className="quiz-filter-bar__group">
              <span className="quiz-filter-bar__label">Course</span>
              <div className="quiz-filter-bar__pills">
                {courseOptions.map((code) => (
                  <button
                    key={code}
                    type="button"
                    className={`quiz-pill ${
                      selectedCourse === code ? 'quiz-pill--active' : ''
                    }`}
                    onClick={() => setSelectedCourse(code)}
                    aria-pressed={selectedCourse === code}
                  >
                    {code === 'All' ? 'All Courses' : code}
                  </button>
                ))}
              </div>
            </div>

            <div className="quiz-filter-bar__group">
              <span className="quiz-filter-bar__label">Status</span>
              <div className="quiz-filter-bar__pills">
                {['All', 'Not Started', 'Completed', 'Passed', 'Needs Review'].map(
                  (status) => (
                    <button
                      key={status}
                      type="button"
                      className={`quiz-pill ${
                        selectedStatus === status ? 'quiz-pill--active' : ''
                      }`}
                      onClick={() => setSelectedStatus(status)}
                      aria-pressed={selectedStatus === status}
                    >
                      {status}
                    </button>
                  ),
                )}
              </div>
            </div>
          </div>
        </div>

        {filteredQuizzes.length > 0 ? (
          <div className="quiz-cards-grid">
            {filteredQuizzes.map((quiz) => (
              <article key={quiz.id} className="quiz-card">
                <div className="quiz-card__top">
                  <span className="quiz-card__course-pill">
                    {quiz.courseCode}
                  </span>
                  <span
                    className={`quiz-card__difficulty quiz-card__difficulty--${quiz.difficulty.toLowerCase()}`}
                  >
                    {quiz.difficulty}
                  </span>
                </div>

                <p className="quiz-card__course-name">{quiz.courseTitle}</p>
                <h3 className="quiz-card__title">{quiz.title}</h3>

                <div className="quiz-card__specs">
                  <span>{quiz.questions.length} Questions</span>
                  <span>{quiz.durationMinutes} min</span>
                  <span>{quiz.totalMarks} Marks</span>
                </div>

                <div className="quiz-card__status-row">
                  <span
                    className={`quiz-status-badge quiz-status-badge--${quiz.status
                      .toLowerCase()
                      .replace(' ', '-')}`}
                  >
                    {quiz.status}
                  </span>
                  {quiz.bestPercentage !== null && (
                    <span className="quiz-card__best">
                      Best: <strong>{quiz.bestPercentage}%</strong>
                    </span>
                  )}
                </div>

                <div className="quiz-card__footer">
                  {quiz.latestAttempt && (
                    <button
                      type="button"
                      className="btn quiz-card__secondary-btn"
                      onClick={() =>
                        onOpenResult(quiz.id, quiz.latestAttempt.id)
                      }
                    >
                      Review Last
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-primary quiz-card__primary-btn"
                    onClick={() => onOpenInstructions(quiz.id)}
                  >
                    {quiz.attemptCount > 0 ? 'View / Retake' : 'Start Quiz'}
                    <ArrowRightIcon size={15} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="quiz-empty-state">
            <h3>No quizzes match your current filters</h3>
            <p>
              Try clearing your search or selecting a different course or status
              filter.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleClearFilters}
            >
              Show All Quizzes
            </button>
          </div>
        )}
      </section>

      {/* Quiz History Section */}
      <QuizHistorySection attempts={attempts} onOpenResult={onOpenResult} />
    </div>
  )
}
