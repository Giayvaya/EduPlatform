import { useCallback, useEffect, useState } from 'react'
import QuizDashboardView from '../components/quiz/QuizDashboardView'
import QuizInstructionsView from '../components/quiz/QuizInstructionsView'
import QuizTakingView from '../components/quiz/QuizTakingView'
import QuizResultsView from '../components/quiz/QuizResultsView'
import {
  clearQuizDraft,
  getQuizById,
  getQuizTotalMarks,
  loadQuizAttempts,
  saveQuizAttempts,
} from '../data/quizzesData'
import './QuizzesPage.css'

export default function QuizzesPage({
  mode,
  quizId,
  attemptId,
  onNavigateQuizzes,
  onBackToDashboard,
  onGoToCourses,
}) {
  const [attempts, setAttempts] = useState(loadQuizAttempts)

  useEffect(() => {
    saveQuizAttempts(attempts)
  }, [attempts])

  const activeQuiz = quizId ? getQuizById(quizId) : null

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

      const formattedDate = new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      }).format(new Date())

      const newAttempt = {
        id: `attempt-${Date.now()}`,
        quizId: quiz.id,
        courseCode: quiz.courseCode,
        courseTitle: quiz.courseTitle,
        quizTitle: quiz.title,
        score,
        totalMarks,
        percentage,
        passed,
        correctCount,
        incorrectCount,
        timeTakenSeconds,
        autoSubmitted,
        completedAt: formattedDate,
        answers: { ...answers },
      }

      setAttempts((prev) => [newAttempt, ...prev])
      onNavigateQuizzes('result', quiz.id, newAttempt.id)
    },
    [onNavigateQuizzes],
  )

  const handleStartFreshQuiz = (targetQuizId) => {
    clearQuizDraft(targetQuizId)
    onNavigateQuizzes('take', targetQuizId)
  }

  // Handle invalid quizId on instructions, take, or result routes
  if (mode !== 'dashboard' && !activeQuiz) {
    return (
      <div className="quizzes-page">
        <div className="quizzes-page__inner">
          <div className="quiz-not-found">
            <span className="quiz-not-found__tag">Assessment Notice</span>
            <h1>Quiz Not Found</h1>
            <p>
              We couldn&apos;t find a quiz matching{' '}
              <code>{quizId || '(empty)'}</code>. The link may be outdated or
              incorrect.
            </p>
            <div className="quiz-not-found__actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onNavigateQuizzes('dashboard')}
              >
                Back to Quiz Dashboard
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onBackToDashboard}
              >
                Student Dashboard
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
              <span className="quiz-not-found__tag">Result Notice</span>
              <h1>Quiz Attempt Not Found</h1>
              <p>
                We couldn&apos;t locate that attempt record in your local quiz
                history. You can return to the quiz instructions or Quiz
                Dashboard.
              </p>
              <div className="quiz-not-found__actions">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => onNavigateQuizzes('instructions', activeQuiz.id)}
                >
                  View Quiz Instructions
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => onNavigateQuizzes('dashboard')}
                >
                  Back to Quiz Dashboard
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
            onRetakeQuiz={() => handleStartFreshQuiz(activeQuiz.id)}
            onBackToQuizzes={() => onNavigateQuizzes('dashboard')}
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
              onStartQuiz={() => handleStartFreshQuiz(activeQuiz.id)}
              onReviewAttempt={(id) =>
                onNavigateQuizzes('result', activeQuiz.id, id)
              }
              onBack={() => onNavigateQuizzes('dashboard')}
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
            onStartQuiz={() => handleStartFreshQuiz(activeQuiz.id)}
            onReviewAttempt={(id) =>
              onNavigateQuizzes('result', activeQuiz.id, id)
            }
            onBack={() => onNavigateQuizzes('dashboard')}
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
