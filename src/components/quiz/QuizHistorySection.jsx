import { ArrowRightIcon } from '../Icons'
import { formatDurationSeconds, getQuizById } from '../../data/quizzesData'
import { L, fill, useLang } from '../../lib/lang'
import './QuizHistorySection.css'

const TEXT = {
  title: L('ဖြေခဲ့တဲ့ မှတ်တမ်းနှင့် တိုးတက်မှု', 'Quiz History & Improvement', '응시 기록과 성장'),
  subtitle: L(
    'အရင်ဖြေခဲ့တဲ့ အဖြေတွေကို ပြန်ကြည့်ပြီး အမှတ် ဘယ်လောက်တက်လာလဲ စစ်ကြည့်ပါ။',
    'Review past attempts, inspect answers, and track score growth.',
    '지난 답을 다시 보고 점수가 얼마나 올랐는지 확인하세요.',
  ),
  passed: L('အောင်', 'Passed', '합격'),
  failed: L('မအောင်', 'Not Passed', '불합격'),
  change: L('အရင်တစ်ခါထက် {change}%', '{change}% vs previous', '지난번보다 {change}%'),
  completed: L('ဖြေတဲ့အချိန် - {date}', 'Completed: {date}', '완료: {date}'),
  time: L('ကြာချိန် - {time}', 'Time: {time}', '걸린 시간: {time}'),
  marks: L('အမှတ် {total} မှာ {score} မှတ်', '{score}/{total} marks', '{total}점 중 {score}점'),
  review: L('အဖြေ ပြန်ကြည့်ရန်', 'Review Answers', '답 다시 보기'),
  none: L('ဖြေထားတာ မရှိသေးပါ', 'No completed attempts yet', '아직 푼 퀴즈가 없습니다'),
  noneBody: L(
    'အပေါ်က ဉာဏ်စမ်းတစ်ခုခုကို ဖြေကြည့်ပါ။ ရလဒ်နဲ့ အဖြေရှင်းလင်းချက်ကို ဒီမှာ ပြန်ကြည့်နိုင်ပါတယ်။',
    'Start any available quiz above to record your first attempt and review detailed feedback here.',
    '위에서 퀴즈를 하나 풀어 보세요. 결과와 해설을 여기에서 다시 볼 수 있습니다.',
  ),
}

export default function QuizHistorySection({ attempts, onOpenResult }) {
  const { t, n, date } = useLang()

  // Compute improvement compared to an earlier attempt on the same quiz
  const attemptsWithDelta = attempts.filter((item) => getQuizById(item.quizId)).map((attempt, index, list) => {
    const earlierAttempt = list
      .slice(index + 1)
      .find((item) => item.quizId === attempt.quizId)

    const delta = earlierAttempt
      ? attempt.percentage - earlierAttempt.percentage
      : null

    return { ...attempt, quiz: getQuizById(attempt.quizId), delta }
  })

  return (
    <section className="quiz-section" aria-labelledby="quiz-history-heading">
      <div className="quiz-section__header">
        <div>
          <h2 id="quiz-history-heading" className="quiz-section__title">
            {t(TEXT.title)}
          </h2>
          <p className="quiz-section__subtitle">
            {t(TEXT.subtitle)}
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
                      {attempt.quiz.courseCode}
                    </span>
                    <span
                      className={`quiz-history-row__status ${
                        attempt.passed
                          ? 'quiz-history-row__status--pass'
                          : 'quiz-history-row__status--fail'
                      }`}
                    >
                      {t(attempt.passed ? TEXT.passed : TEXT.failed)}
                    </span>
                    {attempt.delta !== null && (
                      <span
                        className={`quiz-history-row__delta ${
                          attempt.delta >= 0
                            ? 'quiz-history-row__delta--up'
                            : 'quiz-history-row__delta--down'
                        }`}
                      >
                        {fill(t(TEXT.change), {
                          change: `${attempt.delta >= 0 ? '+' : ''}${n(attempt.delta)}`,
                        })}
                      </span>
                    )}
                  </div>

                  <h3 className="quiz-history-row__title">
                    {t(attempt.quiz.title)}
                  </h3>

                  <div className="quiz-history-row__meta">
                    <span>{fill(t(TEXT.completed), { date: date(attempt.completedAt) })}</span>
                    <span>
                      {fill(t(TEXT.time), {
                        time: n(formatDurationSeconds(attempt.timeTakenSeconds)),
                      })}
                    </span>
                  </div>
                </div>

                <div className="quiz-history-row__right">
                  <div className="quiz-history-row__score-box">
                    <span className="quiz-history-row__pct">
                      {n(attempt.percentage)}%
                    </span>
                    <span className="quiz-history-row__marks">
                      {fill(t(TEXT.marks), {
                        score: n(attempt.score),
                        total: n(attempt.totalMarks),
                      })}
                    </span>
                  </div>

                  <button
                    type="button"
                    className="btn quiz-history-row__btn"
                    onClick={() => onOpenResult(attempt.quizId, attempt.id)}
                  >
                    {t(TEXT.review)}
                    <ArrowRightIcon size={14} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="quiz-empty-state">
          <h3>{t(TEXT.none)}</h3>
          <p>{t(TEXT.noneBody)}</p>
        </div>
      )}
    </section>
  )
}
