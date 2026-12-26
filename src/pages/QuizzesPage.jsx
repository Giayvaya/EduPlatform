import { useCallback, useEffect, useState } from 'react'
import QuizDashboardView from '../components/quiz/QuizDashboardView'
import QuizInstructionsView from '../components/quiz/QuizInstructionsView'
import QuizTakingView from '../components/quiz/QuizTakingView'
import QuizResultsView from '../components/quiz/QuizResultsView'
import {
  clearQuizDraft,
  getQuizById,
  getQuizTotalMarks,
  hasOpenQuizDraft,
  loadQuizAttempts,
  saveQuizAttempts,
} from '../data/quizzesData'
import Fill from '../components/Fill'
import { L, useLang } from '../lib/lang'
import './QuizzesPage.css'

const TEXT = {
  tag: L('အသိပေးချက်', 'Assessment Notice', '퀴즈 안내'),
  missing: L('ဉာဏ်စမ်းကို ရှာမတွေ့ပါ', 'Quiz Not Found', '퀴즈를 찾을 수 없습니다'),
  missingBody: L(
    '{id} ဆိုတဲ့ ဉာဏ်စမ်း မရှိပါ။ လင့်ခ်ဟောင်းနေတာ ဒါမှမဟုတ် မှားနေတာ ဖြစ်နိုင်ပါတယ်။',
    'We couldn’t find a quiz matching {id}. The link may be outdated or incorrect.',
    '{id}에 해당하는 퀴즈가 없습니다. 오래되었거나 잘못된 주소일 수 있습니다.',
  ),
  quizzes: L('ဉာဏ်စမ်းများသို့ ပြန်သွားရန်', 'Back to Quiz Dashboard', '퀴즈 목록으로'),
  dashboard: L('ဒက်ရှ်ဘုတ်သို့', 'Student Dashboard', '대시보드로'),
  noAttempt: L('ဖြေထားတဲ့ မှတ်တမ်းကို ရှာမတွေ့ပါ', 'Quiz Attempt Not Found', '응시 기록을 찾을 수 없습니다'),
  noAttemptBody: L(
    'ဒီဘရောက်ဇာထဲမှာ အဲဒီမှတ်တမ်း မရှိပါ။ ဉာဏ်စမ်းစာမျက်နှာကို ပြန်သွားနိုင်ပါတယ်။',
    'We couldn’t locate that attempt record in your local quiz history. You can return to the quiz instructions or Quiz Dashboard.',
    '이 브라우저에 그 응시 기록이 없습니다. 퀴즈 안내나 퀴즈 목록으로 돌아갈 수 있습니다.',
  ),
  instructions: L('ဉာဏ်စမ်းအကြောင်း ကြည့်ရန်', 'View Quiz Instructions', '퀴즈 안내 보기'),
}

export default function QuizzesPage({
  mode,
  quizId,
  attemptId,
  onNavigateQuizzes,
  onBackToDashboard,
  onGoToCourses,
}) {
  const { t } = useLang()
  const [attempts, setAttempts] = useState(loadQuizAttempts)

  useEffect(() => {
    saveQuizAttempts(attempts)
  }, [attempts])

  const activeQuiz = quizId ? getQuizById(quizId) : null
  // A quiz belongs to a course, so the way back leads there.
  const backToCourse = () => (window.location.hash = `#/dashboard/course/${activeQuiz.courseId}/quizzes`)

  const handleSubmitAttempt = useCallback(
    ({ quiz, answers, timeTakenSeconds, autoSubmitted }) => {
      const totalMarks = getQuizTotalMarks(quiz)
      let score = 0
      let correctCount = 0
      let incorrectCount = 0

      quiz.questions.forEach((question) => {
        const chosen = answers[question.id]
        if (chosen === question.correctAnswer) {
          score += question.marks || 1
          correctCount += 1
        } else {
          incorrectCount += 1
        }
      })

      const percentage =
        totalMarks > 0 ? Math.round((score / totalMarks) * 100) : 0
      const passed = percentage >= quiz.passingPercentage

      const newAttempt = {
        id: `attempt-${Date.now()}`,
        quizId: quiz.id,
        score,
        totalMarks,
        percentage,
        passed,
        correctCount,
        incorrectCount,
        timeTakenSeconds,
        autoSubmitted,
        completedAt: new Date().toISOString(),
        answers: { ...answers },
      }

      // Saved before leaving: the result opens as a new page and reads the saved history.
      const next = [newAttempt, ...loadQuizAttempts()]
      saveQuizAttempts(next)
      setAttempts(next)
      onNavigateQuizzes('result', quiz.id, newAttempt.id)
    },
    [onNavigateQuizzes],
  )

  // An unfinished quiz goes on where it was left. One whose time ran out starts again.
  const handleStartQuiz = (targetQuizId) => {
    if (!hasOpenQuizDraft(targetQuizId)) clearQuizDraft(targetQuizId)
    onNavigateQuizzes('take', targetQuizId)
  }

  // Handle invalid quizId on instructions, take, or result routes
  if (mode !== 'dashboard' && !activeQuiz) {
    return (
      <div className="quizzes-page">
        <div className="quizzes-page__inner">
          <div className="quiz-not-found">
            <span className="quiz-not-found__tag">{t(TEXT.tag)}</span>
            <h1>{t(TEXT.missing)}</h1>
            <p>
              <Fill
                text={t(TEXT.missingBody)}
                values={{ id: <code>{quizId || '—'}</code> }}
              />
            </p>
            <div className="quiz-not-found__actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onNavigateQuizzes('dashboard')}
              >
                {t(TEXT.quizzes)}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onBackToDashboard}
              >
                {t(TEXT.dashboard)}
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Handle result view (including missing attemptId fallback)
  if (mode === 'result' && activeQuiz) {
    const matchedAttempt =
      attempts.find((a) => a.id === attemptId && a.quizId === activeQuiz.id) ||
      null

    if (!matchedAttempt) {
      return (
        <div className="quizzes-page">
          <div className="quizzes-page__inner">
            <div className="quiz-not-found">
              <span className="quiz-not-found__tag">{t(TEXT.tag)}</span>
              <h1>{t(TEXT.noAttempt)}</h1>
              <p>{t(TEXT.noAttemptBody)}</p>
              <div className="quiz-not-found__actions">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => onNavigateQuizzes('instructions', activeQuiz.id)}
                >
                  {t(TEXT.instructions)}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => onNavigateQuizzes('dashboard')}
                >
                  {t(TEXT.quizzes)}
                </button>
              </div>
            </div>
          </div>
        </div>
      )
    }

    return (
      <div className="quizzes-page">
        <div className="quizzes-page__inner">
          <QuizResultsView
            quiz={activeQuiz}
            attempt={matchedAttempt}
            onRetakeQuiz={() => handleStartQuiz(activeQuiz.id)}
            onBackToQuizzes={backToCourse}
            onBackToDashboard={onBackToDashboard}
          />
        </div>
      </div>
    )
  }

  // Handle quiz taking view (prevent retaking single-attempt exam if already completed)
  if (mode === 'take' && activeQuiz) {
    const priorForQuiz = attempts.filter((a) => a.quizId === activeQuiz.id)
    if (!activeQuiz.allowRetake && priorForQuiz.length > 0) {
      return (
        <div className="quizzes-page">
          <div className="quizzes-page__inner">
            <QuizInstructionsView
              quiz={activeQuiz}
              previousAttempts={priorForQuiz}
              onStartQuiz={() => handleStartQuiz(activeQuiz.id)}
              onReviewAttempt={(id) =>
                onNavigateQuizzes('result', activeQuiz.id, id)
              }
              onBack={backToCourse}
            />
          </div>
        </div>
      )
    }

    return (
      <div className="quizzes-page">
        <div className="quizzes-page__inner">
          <QuizTakingView
            key={activeQuiz.id}
            quiz={activeQuiz}
            onSubmitAttempt={handleSubmitAttempt}
            onExitQuiz={() => onNavigateQuizzes('instructions', activeQuiz.id)}
          />
        </div>
      </div>
    )
  }

  // Handle instructions view
  if (mode === 'instructions' && activeQuiz) {
    const priorForQuiz = attempts.filter((a) => a.quizId === activeQuiz.id)

    return (
      <div className="quizzes-page">
        <div className="quizzes-page__inner">
          <QuizInstructionsView
            quiz={activeQuiz}
            previousAttempts={priorForQuiz}
            onStartQuiz={() => handleStartQuiz(activeQuiz.id)}
            onReviewAttempt={(id) =>
              onNavigateQuizzes('result', activeQuiz.id, id)
            }
            onBack={backToCourse}
          />
        </div>
      </div>
    )
  }

  // Default: Quiz Dashboard
  return (
    <div className="quizzes-page">
      <div className="quizzes-page__inner">
        <QuizDashboardView
          attempts={attempts}
          onOpenInstructions={(id) => onNavigateQuizzes('instructions', id)}
          onOpenResult={(qId, aId) => onNavigateQuizzes('result', qId, aId)}
          onBackToDashboard={onBackToDashboard}
          onGoToCourses={onGoToCourses}
        />
      </div>
    </div>
  )
}
