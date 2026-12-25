import { ArrowRightIcon } from '../Icons'
import { ChevronLeftIcon } from '../classroom/ClassroomIcons'
import { findOption, formatDurationSeconds } from '../../data/quizzesData'
import { L, fill, useLang } from '../../lib/lang'
import './QuizResultsView.css'

const TEXT = {
  back: L('ဉာဏ်စမ်းများသို့ ပြန်သွားရန်', 'Back to Quiz Dashboard', '퀴즈 목록으로'),
  dashboard: L('ဒက်ရှ်ဘုတ်သို့', 'Student Dashboard', '대시보드로'),
  passed: L('အောင်ပါတယ်', 'Passed', '합격'),
  failed: L('မအောင်သေးပါ', 'Not Passed', '불합격'),
  auto: L('အချိန်ကုန်လို့ အလိုအလျောက် တင်ထားပါတယ်', 'Auto-Submitted (Time Up)', '시간 종료로 자동 제출'),
  meta: L('{date} မှာ ဖြေခဲ့ • အောင်မှတ် {passing}%', 'Completed on {date} • Passing score: {passing}%', '{date} 완료 • 합격 점수 {passing}%'),
  marks: L('အမှတ် {total} မှာ {score} မှတ်', '{score} / {total} marks', '{total}점 중 {score}점'),
  breakdown: L('ရလဒ် အကျဉ်း', 'Attempt performance breakdown', '결과 요약'),
  total: L('စုစုပေါင်း ရမှတ်', 'Total Score', '총점'),
  correctCount: L('မှန်တဲ့ အဖြေ', 'Correct Answers', '맞힌 문제'),
  wrongCount: L('မှား / မဖြေရသေး', 'Incorrect / Unanswered', '틀림 / 답 없음'),
  time: L('ဖြေဆိုခဲ့ချိန်', 'Time Taken', '걸린 시간'),
  retakeNote: L(
    'အောက်က ရှင်းလင်းချက်တွေကို ဖတ်ပြီးမှ ပြန်ဖြေကြည့်ပါ။ အမှတ် ပိုတက်လာပါလိမ့်မယ်။',
    'Review each explanation below, then retake the quiz whenever you want to improve your score.',
    '아래 해설을 읽고, 점수를 올리고 싶을 때 다시 풀어 보세요.',
  ),
  onceNote: L(
    'ဒီစာမေးပွဲကို ပြန်ဖြေလို့ မရပါ။ အောက်က ရှင်းလင်းချက်တွေကို ဖတ်ပြီး မှတ်သားထားပါ။',
    'Retakes are disabled for this single-attempt exam. Review the explanations below for your study notes.',
    '이 시험은 다시 풀 수 없습니다. 아래 해설을 읽고 정리해 두세요.',
  ),
  again: L('ပြန်ဖြေမယ်', 'Retake Quiz', '다시 풀기'),
  review: L('မေးခွန်းတစ်ခုချင်း ပြန်ကြည့်ခြင်း', 'Question-by-Question Review', '문제별 해설'),
  question: L('မေးခွန်း {number}', 'Question {number}', '{number}번 문제'),
  correct: L('မှန်', 'Correct', '정답'),
  incorrect: L('မှား', 'Incorrect', '오답'),
  yours: L('သင့်အဖြေ -', 'Your Answer:', '내 답:'),
  unanswered: L('မဖြေခဲ့ပါ', 'Not Answered', '답하지 않음'),
  right: L('အဖြေမှန် -', 'Correct Answer:', '정답:'),
  explanation: L('ရှင်းလင်းချက် -', 'Explanation:', '해설:'),
}

export default function QuizResultsView({
  quiz,
  attempt,
  onRetakeQuiz,
  onBackToQuizzes,
  onBackToDashboard,
}) {
  const { t, n, date } = useLang()

  return (
    <div className="quiz-results">
      <div className="quiz-results__nav-row">
        <button
          type="button"
          className="quiz-back-link"
          onClick={onBackToQuizzes}
        >
          <ChevronLeftIcon size={16} />
          <span>{t(TEXT.back)}</span>
        </button>

        <button
          type="button"
          className="btn btn-secondary quiz-results__dash-btn"
          onClick={onBackToDashboard}
        >
          {t(TEXT.dashboard)}
        </button>
      </div>

      {/* Results Summary Hero */}
      <section className="quiz-results-hero">
        <div className="quiz-results-hero__left">
          <div className="quiz-results-hero__badges">
            <span className="quiz-card__course-pill">{quiz.courseCode}</span>
            <span
              className={`quiz-results-status ${
                attempt.passed
                  ? 'quiz-results-status--pass'
                  : 'quiz-results-status--fail'
              }`}
            >
              {t(attempt.passed ? TEXT.passed : TEXT.failed)}
            </span>
            {attempt.autoSubmitted && (
              <span className="quiz-results-auto-badge">
                {t(TEXT.auto)}
              </span>
            )}
          </div>

          <h1 className="quiz-results-hero__title">{t(quiz.title)}</h1>
          <p className="quiz-results-hero__meta">
            {fill(t(TEXT.meta), {
              date: date(attempt.completedAt),
              passing: n(quiz.passingPercentage),
            })}
          </p>
        </div>

        <div className="quiz-results-hero__score">
          <span className="quiz-results-hero__pct">{n(attempt.percentage)}%</span>
          <span className="quiz-results-hero__marks">
            {fill(t(TEXT.marks), {
              score: n(attempt.score),
              total: n(attempt.totalMarks),
            })}
          </span>
        </div>
      </section>

      {/* Four Breakdown Cards */}
      <section
        className="quiz-results-metrics"
        aria-label={t(TEXT.breakdown)}
      >
        <div className="quiz-metric-tile quiz-metric-tile--powder">
          <span>{t(TEXT.total)}</span>
          <strong>
            {n(attempt.score)}/{n(attempt.totalMarks)}
          </strong>
        </div>
        <div className="quiz-metric-tile quiz-metric-tile--sage">
          <span>{t(TEXT.correctCount)}</span>
          <strong>{n(attempt.correctCount)}</strong>
        </div>
        <div className="quiz-metric-tile quiz-metric-tile--pink">
          <span>{t(TEXT.wrongCount)}</span>
          <strong>{n(attempt.incorrectCount)}</strong>
        </div>
        <div className="quiz-metric-tile quiz-metric-tile--lavender">
          <span>{t(TEXT.time)}</span>
          <strong>{n(formatDurationSeconds(attempt.timeTakenSeconds))}</strong>
        </div>
      </section>

      {/* Retake Banner */}
      <div className="quiz-results-actions-bar">
        <p>{t(quiz.allowRetake ? TEXT.retakeNote : TEXT.onceNote)}</p>

        {quiz.allowRetake && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={onRetakeQuiz}
          >
            {t(TEXT.again)}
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
          {t(TEXT.review)}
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
                    {fill(t(TEXT.question), { number: n(idx + 1) })}
                  </span>
                  <div className="quiz-review-card__right-tags">
                    <span
                      className={`quiz-review-card__badge ${
                        isCorrect
                          ? 'quiz-review-card__badge--correct'
                          : 'quiz-review-card__badge--incorrect'
                      }`}
                    >
                      {t(isCorrect ? TEXT.correct : TEXT.incorrect)}
                    </span>
                    <span className="quiz-review-card__marks">
                      {fill(t(TEXT.marks), {
                        score: n(isCorrect ? question.marks : 0),
                        total: n(question.marks),
                      })}
                    </span>
                  </div>
                </div>

                <h3 className="quiz-review-card__prompt">{t(question.prompt)}</h3>

                <div className="quiz-review-card__answers">
                  <div className="quiz-review-answer-row">
                    <span className="quiz-review-answer-label">
                      {t(TEXT.yours)}
                    </span>
                    <span
                      className={
                        isCorrect
                          ? 'quiz-review-answer-val--correct'
                          : 'quiz-review-answer-val--incorrect'
                      }
                    >
                      {t(findOption(question, selectedAnswer) ?? TEXT.unanswered)}
                    </span>
                  </div>

                  {!isCorrect && (
                    <div className="quiz-review-answer-row">
                      <span className="quiz-review-answer-label">
                        {t(TEXT.right)}
                      </span>
                      <span className="quiz-review-answer-val--correct">
                        {t(findOption(question, question.correctAnswer))}
                      </span>
                    </div>
                  )}
                </div>

                <div className="quiz-review-card__explanation">
                  <strong>{t(TEXT.explanation)}</strong> {t(question.explanation)}
                </div>
              </li>
            )
          })}
        </ol>
      </section>
    </div>
  )
}
