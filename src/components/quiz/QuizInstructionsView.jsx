import { ArrowRightIcon, InfoIcon } from '../Icons'
import { ChevronLeftIcon } from '../classroom/ClassroomIcons'
import Fill from '../Fill'
import { DIFFICULTY_NAMES } from '../../data/coursesData'
import { getQuizTotalMarks, hasOpenQuizDraft } from '../../data/quizzesData'
import { L, fill, useLang } from '../../lib/lang'
import './QuizInstructionsView.css'

const TEXT = {
  back: L('ဉာဏ်စမ်းများသို့ ပြန်သွားရန်', 'Back to Quiz Dashboard', '퀴즈 목록으로'),
  retakes: L('ပြန်ဖြေလို့ ရပါတယ်', 'Retakes Allowed', '다시 풀기 가능'),
  once: L('တစ်ကြိမ်ပဲ ဖြေခွင့်ရှိ', 'Single Attempt Exam', '한 번만 응시'),
  questions: L('မေးခွန်း', 'Questions', '문제 수'),
  time: L('ဖြေဆိုချိန်', 'Time Limit', '제한 시간'),
  minutes: L('{minutes} မိနစ်', '{minutes} min', '{minutes}분'),
  marks: L('စုစုပေါင်း အမှတ်', 'Total Marks', '총점'),
  passing: L('အောင်မှတ်', 'Passing Score', '합격 점수'),
  before: L('မဖြေခင် ဖတ်ထားပါ', 'Before You Begin', '시작하기 전에'),
  taken: L(
    'ဒီစာမေးပွဲကို ဖြေပြီးသွားပါပြီ။ ရမှတ်က {score} ပါ။ တစ်ကြိမ်ပဲ ဖြေခွင့်ရှိတဲ့အတွက် အဖြေတွေကိုပဲ ပြန်ကြည့်နိုင်ပါတယ်။',
    'You have already completed this single-attempt exam with a score of {score}. You can review your submitted answers below.',
    '한 번만 볼 수 있는 시험이며 이미 {score}로 마쳤습니다. 아래에서 제출한 답을 다시 볼 수 있습니다.',
  ),
  review: L('အရင်ဖြေထားတာ ပြန်ကြည့်ရန် ({score}%)', 'Review Previous Attempt ({score}%)', '지난 응시 보기 ({score}%)'),
  again: L('ပြန်ဖြေမယ်', 'Retake Quiz', '다시 풀기'),
  resume: L('ဆက်ဖြေမယ်', 'Continue Quiz', '이어서 풀기'),
  start: L('စဖြေမယ်', 'Start Quiz', '시작하기'),
}

export default function QuizInstructionsView({
  quiz,
  previousAttempts,
  onStartQuiz,
  onReviewAttempt,
  onBack,
}) {
  const { t, n } = useLang()
  const totalMarks = getQuizTotalMarks(quiz)
  const latestAttempt = previousAttempts[0] || null
  const startLabel = hasOpenQuizDraft(quiz.id)
    ? TEXT.resume
    : previousAttempts.length > 0
      ? TEXT.again
      : TEXT.start
  const canStart = quiz.allowRetake || previousAttempts.length === 0

  return (
    <div className="quiz-instructions">
      <button type="button" className="quiz-back-link" onClick={onBack}>
        <ChevronLeftIcon size={16} />
        <span>{t(TEXT.back)}</span>
      </button>

      <article className="quiz-instructions-card">
        <div className="quiz-instructions-card__hero">
          <div className="quiz-instructions-card__badges">
            <span className="quiz-card__course-pill">{quiz.courseCode}</span>
            <span
              className={`quiz-card__difficulty quiz-card__difficulty--${quiz.difficulty.toLowerCase()}`}
            >
              {t(DIFFICULTY_NAMES[quiz.difficulty])}
            </span>
            <span className="quiz-instructions-card__retake-tag">
              {t(quiz.allowRetake ? TEXT.retakes : TEXT.once)}
            </span>
          </div>

          <p className="quiz-instructions-card__course">{t(quiz.courseTitle)}</p>
          <h1 className="quiz-instructions-card__title">{t(quiz.title)}</h1>
        </div>

        <div className="quiz-instructions-card__body">
          {/* Key Exam Specifications */}
          <div className="quiz-specs-grid">
            <div className="quiz-spec-box quiz-spec-box--powder">
              <span className="quiz-spec-box__label">{t(TEXT.questions)}</span>
              <strong className="quiz-spec-box__value">
                {n(quiz.questions.length)}
              </strong>
            </div>
            <div className="quiz-spec-box quiz-spec-box--lavender">
              <span className="quiz-spec-box__label">{t(TEXT.time)}</span>
              <strong className="quiz-spec-box__value">
                {fill(t(TEXT.minutes), { minutes: n(quiz.durationMinutes) })}
              </strong>
            </div>
            <div className="quiz-spec-box quiz-spec-box--sage">
              <span className="quiz-spec-box__label">{t(TEXT.marks)}</span>
              <strong className="quiz-spec-box__value">{n(totalMarks)}</strong>
            </div>
            <div className="quiz-spec-box quiz-spec-box--peach">
              <span className="quiz-spec-box__label">{t(TEXT.passing)}</span>
              <strong className="quiz-spec-box__value">
                {n(quiz.passingPercentage)}%
              </strong>
            </div>
          </div>

          {/* Instructions List */}
          <div className="quiz-instructions-list-box">
            <h2>{t(TEXT.before)}</h2>
            <ul>
              {quiz.instructions.map((line, index) => (
                <li key={index}>
                  <span className="quiz-instructions-num">{n(index + 1)}</span>
                  <span>{t(line)}</span>
                </li>
              ))}
            </ul>
          </div>

          {!canStart && latestAttempt && (
            <div className="quiz-instructions-notice" role="note">
              <InfoIcon size={17} />
              <p>
                <Fill
                  text={t(TEXT.taken)}
                  values={{ score: <strong>{n(latestAttempt.percentage)}%</strong> }}
                />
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
                {fill(t(TEXT.review), { score: n(latestAttempt.percentage) })}
              </button>
            )}

            {canStart && (
              <button
                type="button"
                className="btn btn-primary quiz-instructions-start-btn"
                onClick={onStartQuiz}
              >
                {t(startLabel)}
                <ArrowRightIcon size={16} />
              </button>
            )}
          </div>
        </div>
      </article>
    </div>
  )
}
