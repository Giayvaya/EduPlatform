import { ArrowRightIcon, InfoIcon } from '../Icons'
import { ChevronLeftIcon } from '../classroom/ClassroomIcons'
import Fill from '../Fill'
import { DIFFICULTY_NAMES } from '../../data/coursesData'
import { getQuizTotalMarks, hasOpenQuizDraft } from '../../data/quizzesData'
import { L, fill, useLang } from '../../lib/lang'
import './QuizInstructionsView.css'

const TEXT = {
  back: L('သင်တန်းသို့ ပြန်သွားရန်', 'Back to the course', '강좌로 돌아가기'),
  retakes: L('ပြန်ဖြေလို့ ရပါတယ်', 'Retakes allowed', '다시 풀 수 있음'),
  once: L('တစ်ကြိမ်ပဲ ဖြေခွင့်ရှိပါတယ်', 'One attempt only', '1회만 응시 가능'),
  questions: L('မေးခွန်း', 'Questions', '문제 수'),
  time: L('ဖြေဆိုချိန်', 'Time limit', '제한 시간'),
  minutes: L('{minutes} မိနစ်', '{minutes} min', '{minutes}분'),
  marks: L('စုစုပေါင်း အမှတ်', 'Total marks', '총점'),
  passing: L('အောင်မှတ်', 'Pass mark', '합격 점수'),
  before: L('မဖြေခင် ဖတ်ထားပါ', 'Before you begin', '시작하기 전에'),
  taken: L(
    'ဒီစာမေးပွဲကို ဖြေပြီးသွားပါပြီ။ ရမှတ်က {score} ပါ။ တစ်ကြိမ်ပဲ ဖြေခွင့်ရှိတာမို့ အောက်မှာ အဖြေတွေကိုပဲ ပြန်ကြည့်နိုင်ပါတယ်။',
    'You’ve already taken this exam and scored {score}. It can be taken only once, but you can review your answers below.',
    '이미 응시한 시험이며 점수는 {score}입니다. 한 번만 응시할 수 있지만, 제출한 답은 아래에서 다시 볼 수 있습니다.',
  ),
  review: L('အရင်ဖြေထားတာ ပြန်ကြည့်ရန် ({score}%)', 'Review your last attempt ({score}%)', '지난 결과 보기 ({score}%)'),
  again: L('ပြန်ဖြေရန်', 'Retake the quiz', '다시 풀기'),
  resume: L('ဆက်ဖြေရန်', 'Continue the quiz', '이어서 풀기'),
  start: L('စဖြေရန်', 'Start the quiz', '시작하기'),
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
  const startLabel = hasOpenQuizDraft(quiz)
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
