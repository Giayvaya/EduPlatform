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
  getQuizById,
} from '../../data/quizzesData'
import { DIFFICULTY_NAMES } from '../../data/coursesData'
import { L, fill, matches, useLang } from '../../lib/lang'
import QuizHistorySection from './QuizHistorySection'
import './QuizDashboardView.css'

const TEXT = {
  eyebrow: L('ဉာဏ်စမ်းနှင့် စာမေးပွဲများ', 'Quizzes & Exams', '퀴즈와 시험'),
  demo: L('နမူနာ', 'Demo Assessment Center', '예시'),
  title: L('ဉာဏ်စမ်းနှင့် စာမေးပွဲများ', 'Assessments & Examination Center', '퀴즈와 시험'),
  subtitle: L(
    'ကိုရီးယားဘာသာ၊ IELTS နဲ့ GED/IGCSE မှာ ဘယ်လောက် နားလည်နေပြီလဲ စမ်းဖြေကြည့်ပါ။ အဖြေရှင်းလင်းချက်ကို ဖတ်ပြီး အမှတ် ဘယ်လောက်တက်လာလဲ ပြန်ကြည့်နိုင်ပါတယ်။',
    'Test your understanding across Korean, IELTS, and GED/IGCSE courses, review detailed explanations, and track your score improvement over time.',
    '한국어, IELTS, GED/IGCSE를 얼마나 이해했는지 풀어 보고, 해설을 읽고, 점수가 오르는 것을 확인하세요.',
  ),
  catalog: L('သင်တန်းစာရင်း', 'Course Catalog', '강좌 목록'),
  dashboard: L('ဒက်ရှ်ဘုတ်သို့', 'Back to Dashboard', '대시보드로'),
  overview: L('ဉာဏ်စမ်း အကျဉ်းချုပ်', 'Quiz overview statistics', '퀴즈 요약'),
  available: L('ဖြေနိုင်တဲ့ ဉာဏ်စမ်း', 'Available Quizzes', '풀 수 있는 퀴즈'),
  availableNote: L('တက်နေတဲ့ သင်တန်းတွေထဲက', 'Across enrolled courses', '수강 중인 강좌 전체'),
  completed: L('ဖြေပြီးတဲ့ ဉာဏ်စမ်း', 'Completed Quizzes', '푼 퀴즈'),
  attempts: L('စုစုပေါင်း {count} ကြိမ် ဖြေထား', 'Total attempts: {count}', '모두 {count}번 응시'),
  average: L('ပျမ်းမျှ ရမှတ်', 'Average Score', '평균 점수'),
  averageNote: L('ဖြေထားသမျှရဲ့ ပျမ်းမျှ', 'Across submitted attempts', '제출한 응시 전체'),
  upcoming: L('လာမယ့် စာမေးပွဲ', 'Upcoming Exams', '예정된 시험'),
  upcomingNote: L('နမူနာ အချိန်ဇယားအရ', 'Scheduled demo windows', '예시 일정'),
  exams: L('လာမယ့် စာမေးပွဲများ', 'Upcoming Examinations', '다가오는 시험'),
  examsNote: L(
    'နမူနာစာမေးပွဲတွေပါ။ အသေးစိတ်ကို အရင်ကြည့်ပြီး အဆင်သင့်ဖြစ်ရင် ဖြေနိုင်ပါတယ်။',
    'Scheduled demo exams you can preview or begin when ready.',
    '미리 살펴보고 준비되면 시작할 수 있는 예시 시험입니다.',
  ),
  minutes: L('{minutes} မိနစ်', '{minutes} min', '{minutes}분'),
  details: L('အသေးစိတ် ကြည့်ရန်', 'View Details', '자세히 보기'),
  list: L('ဉာဏ်စမ်းများ', 'Available Quizzes & Tests', '퀴즈 목록'),
  listNote: L(
    'သင်တန်းအလိုက်၊ အခြေအနေအလိုက် ရွေးကြည့်နိုင်ပါတယ်။',
    'Search or filter assessments by course and completion status.',
    '강좌와 진행 상태로 찾아보세요.',
  ),
  search: L('ဉာဏ်စမ်း ဒါမှမဟုတ် သင်တန်းအမည်နဲ့ ရှာပါ', 'Search quizzes by title or course...', '퀴즈나 강좌 이름으로 검색'),
  clear: L('ရွေးထားတာ ဖျက်ရန်', 'Clear Filters', '필터 지우기'),
  course: L('သင်တန်း', 'Course', '강좌'),
  allCourses: L('သင်တန်းအားလုံး', 'All Courses', '전체 강좌'),
  status: L('အခြေအနေ', 'Status', '상태'),
  questions: L('မေးခွန်း {count} ခု', '{count} Questions', '{count}문제'),
  marks: L('အမှတ် {count}', '{count} Marks', '{count}점'),
  best: L('အမှတ်အများဆုံး -', 'Best:', '최고:'),
  review: L('အဖြေ ပြန်ကြည့်ရန်', 'Review Last', '지난 답 보기'),
  again: L('ကြည့်ရန် / ပြန်ဖြေရန်', 'View / Retake', '보기 / 다시 풀기'),
  start: L('စဖြေမယ်', 'Start Quiz', '시작하기'),
  none: L('ရွေးထားတာနဲ့ ကိုက်ညီတဲ့ ဉာဏ်စမ်း မရှိပါ', 'No quizzes match your current filters', '조건에 맞는 퀴즈가 없습니다'),
  noneBody: L(
    'ရှာတဲ့စကားလုံးကို ဖျက်ကြည့်ပါ။ ဒါမှမဟုတ် အခြားသင်တန်း၊ အခြားအခြေအနေကို ရွေးကြည့်ပါ။',
    'Try clearing your search or selecting a different course or status filter.',
    '검색어를 지우거나 다른 강좌, 다른 상태를 골라 보세요.',
  ),
  all: L('ဉာဏ်စမ်းအားလုံး ပြရန်', 'Show All Quizzes', '퀴즈 모두 보기'),
}

// The filter and the colours use the English words.
const STATUS = {
  All: L('အားလုံး', 'All', '전체'),
  'Not Started': L('မဖြေရသေး', 'Not Started', '시작 전'),
  Completed: L('ဖြေပြီး', 'Completed', '완료'),
  Passed: L('အောင်', 'Passed', '합격'),
  'Needs Review': L('ပြန်လေ့လာရန်', 'Needs Review', '복습 필요'),
}

export default function QuizDashboardView({
  attempts,
  onOpenInstructions,
  onOpenResult,
  onBackToDashboard,
  onGoToCourses,
}) {
  const { t, n, date } = useLang()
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
    return quizzesWithStatus.filter((quiz) => {
      const matchesSearch = matches(
        searchQuery,
        quiz.title,
        quiz.courseTitle,
        quiz.courseCode,
      )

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
            <span className="quiz-welcome__eyebrow">{t(TEXT.eyebrow)}</span>
            <span className="quiz-welcome__demo-pill">{t(TEXT.demo)}</span>
          </div>
          <h1 className="quiz-welcome__title">{t(TEXT.title)}</h1>
          <p className="quiz-welcome__subtitle">{t(TEXT.subtitle)}</p>
        </div>

        <div className="quiz-welcome__actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onGoToCourses}
          >
            {t(TEXT.catalog)}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={onBackToDashboard}
          >
            {t(TEXT.dashboard)}
          </button>
        </div>
      </section>

      {/* Four Pastel Overview Cards */}
      <section className="quiz-stats-grid" aria-label={t(TEXT.overview)}>
        <article className="quiz-stat-card quiz-stat-card--powder">
          <div className="quiz-stat-card__top">
            <span>{t(TEXT.available)}</span>
            <span className="quiz-stat-card__icon">
              <QuizIcon size={18} />
            </span>
          </div>
          <div className="quiz-stat-card__value">{n(stats.availableCount)}</div>
          <p className="quiz-stat-card__detail">{t(TEXT.availableNote)}</p>
        </article>

        <article className="quiz-stat-card quiz-stat-card--sage">
          <div className="quiz-stat-card__top">
            <span>{t(TEXT.completed)}</span>
            <span className="quiz-stat-card__icon">
              <CheckCircleIcon size={18} />
            </span>
          </div>
          <div className="quiz-stat-card__value">
            {n(stats.completedQuizzesCount)}
          </div>
          <p className="quiz-stat-card__detail">
            {fill(t(TEXT.attempts), { count: n(stats.totalAttemptsCount) })}
          </p>
        </article>

        <article className="quiz-stat-card quiz-stat-card--lavender">
          <div className="quiz-stat-card__top">
            <span>{t(TEXT.average)}</span>
            <span className="quiz-stat-card__icon">
              <TrophyIcon size={18} />
            </span>
          </div>
          <div className="quiz-stat-card__value">{n(stats.averageScore)}%</div>
          <p className="quiz-stat-card__detail">{t(TEXT.averageNote)}</p>
        </article>

        <article className="quiz-stat-card quiz-stat-card--peach">
          <div className="quiz-stat-card__top">
            <span>{t(TEXT.upcoming)}</span>
            <span className="quiz-stat-card__icon">
              <CalendarIcon size={18} />
            </span>
          </div>
          <div className="quiz-stat-card__value">{n(stats.upcomingCount)}</div>
          <p className="quiz-stat-card__detail">{t(TEXT.upcomingNote)}</p>
        </article>
      </section>

      {/* Upcoming Examinations Strip */}
      <section className="quiz-section" aria-labelledby="upcoming-exams-heading">
        <div className="quiz-section__header">
          <div>
            <h2 id="upcoming-exams-heading" className="quiz-section__title">
              {t(TEXT.exams)}
            </h2>
            <p className="quiz-section__subtitle">
              {t(TEXT.examsNote)}
            </p>
          </div>
        </div>

        <div className="upcoming-exams-grid">
          {UPCOMING_EXAMS.map((exam) => ({ ...exam, quiz: getQuizById(exam.quizId) })).map((exam, idx) => (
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
                  {exam.quiz.courseCode}
                </span>
                <h3>{t(exam.quiz.title)}</h3>
                <div className="upcoming-exam-card__meta">
                  <span>
                    <CalendarIcon size={14} /> {date(exam.startsAt)}
                  </span>
                  <span>
                    <ClockMetricIcon size={14} />{' '}
                    {fill(t(TEXT.minutes), { minutes: n(exam.quiz.durationMinutes) })}
                  </span>
                </div>
              </div>

              <button
                type="button"
                className="btn btn-primary upcoming-exam-card__btn"
                onClick={() => onOpenInstructions(exam.quizId)}
              >
                {t(TEXT.details)}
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
              {t(TEXT.list)}
            </h2>
            <p className="quiz-section__subtitle">
              {t(TEXT.listNote)}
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
                placeholder={t(TEXT.search)}
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                aria-label={t(TEXT.search)}
              />
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleClearFilters}
              >
                {t(TEXT.clear)}
              </button>
            )}
          </div>

          <div className="quiz-filter-bar__groups">
            <div className="quiz-filter-bar__group">
              <span className="quiz-filter-bar__label">{t(TEXT.course)}</span>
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
                    {code === 'All' ? t(TEXT.allCourses) : code}
                  </button>
                ))}
              </div>
            </div>

            <div className="quiz-filter-bar__group">
              <span className="quiz-filter-bar__label">{t(TEXT.status)}</span>
              <div className="quiz-filter-bar__pills">
                {Object.keys(STATUS).map(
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
                      {t(STATUS[status])}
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
                    {t(DIFFICULTY_NAMES[quiz.difficulty])}
                  </span>
                </div>

                <p className="quiz-card__course-name">{t(quiz.courseTitle)}</p>
                <h3 className="quiz-card__title">{t(quiz.title)}</h3>

                <div className="quiz-card__specs">
                  <span>{fill(t(TEXT.questions), { count: n(quiz.questions.length) })}</span>
                  <span>{fill(t(TEXT.minutes), { minutes: n(quiz.durationMinutes) })}</span>
                  <span>{fill(t(TEXT.marks), { count: n(quiz.totalMarks) })}</span>
                </div>

                <div className="quiz-card__status-row">
                  <span
                    className={`quiz-status-badge quiz-status-badge--${quiz.status
                      .toLowerCase()
                      .replace(' ', '-')}`}
                  >
                    {t(STATUS[quiz.status])}
                  </span>
                  {quiz.bestPercentage !== null && (
                    <span className="quiz-card__best">
                      {t(TEXT.best)} <strong>{n(quiz.bestPercentage)}%</strong>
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
                      {t(TEXT.review)}
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-primary quiz-card__primary-btn"
                    onClick={() => onOpenInstructions(quiz.id)}
                  >
                    {t(quiz.attemptCount > 0 ? TEXT.again : TEXT.start)}
                    <ArrowRightIcon size={15} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="quiz-empty-state">
            <h3>{t(TEXT.none)}</h3>
            <p>{t(TEXT.noneBody)}</p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleClearFilters}
            >
              {t(TEXT.all)}
            </button>
          </div>
        )}
      </section>

      {/* Quiz History Section */}
      <QuizHistorySection attempts={attempts} onOpenResult={onOpenResult} />
    </div>
  )
}
