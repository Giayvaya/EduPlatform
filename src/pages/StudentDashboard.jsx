import { useEffect, useMemo, useState } from 'react'
import DashboardSidebar from '../components/dashboard/DashboardSidebar'
import WelcomeBanner from '../components/dashboard/WelcomeBanner'
import StatsOverview from '../components/dashboard/StatsOverview'
import ContinueLearning from '../components/dashboard/ContinueLearning'
import MyCoursesSection from '../components/dashboard/MyCoursesSection'
import RecentActivity from '../components/dashboard/RecentActivity'
import WeeklyStudyChart from '../components/dashboard/WeeklyStudyChart'
import UpcomingSchedule from '../components/dashboard/UpcomingSchedule'
import CourseLessonModal from '../components/dashboard/CourseLessonModal'
import QuizProgressCard from '../components/dashboard/QuizProgressCard'
import {
  NotesPlaceholderView,
  SettingsPlaceholderView,
} from '../components/dashboard/DashboardPlaceholderViews'
import {
  DASHBOARD_STORAGE_KEYS,
  DEMO_ACHIEVEMENTS_COUNT,
  DEMO_STUDENT,
  ENROLLED_COURSES,
  RECENT_ACTIVITY,
  UPCOMING_SCHEDULE,
  WEEKLY_STUDY_HOURS,
} from '../data/dashboardData'
import {
  computeQuizSummaryStats,
  INITIAL_DEMO_ATTEMPTS,
  loadQuizAttempts,
  saveQuizAttempts,
} from '../data/quizzesData'
import './StudentDashboard.css'

function getDefaultCompletedLessonIds() {
  return ENROLLED_COURSES.flatMap((course) =>
    course.lessons
      .filter((lesson) => lesson.defaultCompleted)
      .map((lesson) => lesson.id),
  )
}

function getDefaultCompletedSessionIds() {
  return UPCOMING_SCHEDULE.filter((session) => session.defaultCompleted).map(
    (session) => session.id,
  )
}

function loadStoredArray(storageKey, fallback) {
  try {
    const raw = window.localStorage.getItem(storageKey)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : fallback
  } catch {
    return fallback
  }
}

export default function StudentDashboard({
  onBackToHome,
  onOpenClassroom,
  onOpenQuizzes,
}) {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [activeCourseId, setActiveCourseId] = useState(null)
  const [resetFeedback, setResetFeedback] = useState('')

  const [completedLessonIds, setCompletedLessonIds] = useState(() =>
    loadStoredArray(
      DASHBOARD_STORAGE_KEYS.COMPLETED_LESSONS,
      getDefaultCompletedLessonIds(),
    ),
  )

  const [completedSessionIds, setCompletedSessionIds] = useState(() =>
    loadStoredArray(
      DASHBOARD_STORAGE_KEYS.COMPLETED_SESSIONS,
      getDefaultCompletedSessionIds(),
    ),
  )

  useEffect(() => {
    try {
      window.localStorage.setItem(
        DASHBOARD_STORAGE_KEYS.COMPLETED_LESSONS,
        JSON.stringify(completedLessonIds),
      )
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
  }, [completedLessonIds])

  useEffect(() => {
    try {
      window.localStorage.setItem(
        DASHBOARD_STORAGE_KEYS.COMPLETED_SESSIONS,
        JSON.stringify(completedSessionIds),
      )
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
  }, [completedSessionIds])

  // Derive live progress stats for each enrolled course
  const coursesWithProgress = useMemo(() => {
    return ENROLLED_COURSES.map((course) => {
      const totalLessons = course.lessons.length
      const completedLessons = course.lessons.filter((lesson) =>
        completedLessonIds.includes(lesson.id),
      ).length
      const progressPercent =
        totalLessons > 0
          ? Math.round((completedLessons / totalLessons) * 100)
          : 0

      return {
        ...course,
        totalLessons,
        completedLessons,
        progressPercent,
      }
    })
  }, [completedLessonIds])

  const totalLessonsCount = useMemo(
    () =>
      coursesWithProgress.reduce((sum, course) => sum + course.totalLessons, 0),
    [coursesWithProgress],
  )

  const completedLessonsCount = useMemo(
    () =>
      coursesWithProgress.reduce(
        (sum, course) => sum + course.completedLessons,
        0,
      ),
    [coursesWithProgress],
  )

  const weeklyHoursTotal = useMemo(
    () => WEEKLY_STUDY_HOURS.reduce((sum, item) => sum + item.hours, 0),
    [],
  )

  const activeCourse = useMemo(
    () =>
      coursesWithProgress.find((course) => course.id === activeCourseId) ||
      null,
    [coursesWithProgress, activeCourseId],
  )

  const handleToggleLesson = (lessonId) => {
    setCompletedLessonIds((prev) =>
      prev.includes(lessonId)
        ? prev.filter((id) => id !== lessonId)
        : [...prev, lessonId],
    )
  }

  const handleToggleSession = (sessionId) => {
    setCompletedSessionIds((prev) =>
      prev.includes(sessionId)
        ? prev.filter((id) => id !== sessionId)
        : [...prev, sessionId],
    )
  }

  const [quizStats, setQuizStats] = useState(() =>
    computeQuizSummaryStats(loadQuizAttempts()),
  )

  const handleResetDemoData = () => {
    setCompletedLessonIds(getDefaultCompletedLessonIds())
    setCompletedSessionIds(getDefaultCompletedSessionIds())
    saveQuizAttempts(INITIAL_DEMO_ATTEMPTS)
    setQuizStats(computeQuizSummaryStats(INITIAL_DEMO_ATTEMPTS))
    setResetFeedback(
      'Demo lessons, study schedule, and quiz history have been reset.',
    )
  }

  const handleSelectTab = (tabId) => {
    if (tabId === 'quizzes' && onOpenQuizzes) {
      onOpenQuizzes()
      return
    }
    setActiveTab(tabId)
    setResetFeedback('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleContinueInClassroom = (course) => {
    if (!onOpenClassroom) {
      setActiveCourseId(course.id)
      return
    }
    const nextLesson =
      course.lessons.find(
        (lesson) => !completedLessonIds.includes(lesson.id),
      ) || course.lessons[0]
    onOpenClassroom(course.id, nextLesson?.id || null)
  }

  return (
    <div className="student-dashboard">
      <DashboardSidebar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        onBackToHome={onBackToHome}
        mobileOpen={mobileMenuOpen}
        onToggleMobile={setMobileMenuOpen}
        studentName={DEMO_STUDENT.firstName}
      />

      <div className="student-dashboard__content">
        <div className="student-dashboard__inner">
          {activeTab === 'dashboard' && (
            <>
              <WelcomeBanner
                studentName={DEMO_STUDENT.firstName}
                onOpenCourses={() => handleSelectTab('courses')}
              />

              <StatsOverview
                enrolledCount={coursesWithProgress.length}
                completedLessonsCount={completedLessonsCount}
                totalLessonsCount={totalLessonsCount}
                weeklyHoursTotal={weeklyHoursTotal}
                achievementsCount={DEMO_ACHIEVEMENTS_COUNT}
              />

              {onOpenQuizzes && (
                <QuizProgressCard
                  stats={quizStats}
                  onOpenQuizzes={onOpenQuizzes}
                />
              )}

              <ContinueLearning
                courses={coursesWithProgress}
                onContinueCourse={handleContinueInClassroom}
              />

              <MyCoursesSection
                courses={coursesWithProgress}
                onOpenCourseDetails={(course) => setActiveCourseId(course.id)}
              />

              <div className="student-dashboard__two-col">
                <WeeklyStudyChart data={WEEKLY_STUDY_HOURS} />
                <RecentActivity activities={RECENT_ACTIVITY} />
              </div>

              <UpcomingSchedule
                sessions={UPCOMING_SCHEDULE}
                completedSessionIds={completedSessionIds}
                onToggleSession={handleToggleSession}
              />
            </>
          )}

          {activeTab === 'courses' && (
            <MyCoursesSection
              courses={coursesWithProgress}
              onOpenCourseDetails={(course) => setActiveCourseId(course.id)}
            />
          )}

          {activeTab === 'schedule' && (
            <UpcomingSchedule
              sessions={UPCOMING_SCHEDULE}
              completedSessionIds={completedSessionIds}
              onToggleSession={handleToggleSession}
            />
          )}

          {activeTab === 'notes' && <NotesPlaceholderView />}

          {activeTab === 'settings' && (
            <SettingsPlaceholderView
              studentName={DEMO_STUDENT.fullName}
              onResetDemoData={handleResetDemoData}
              resetFeedback={resetFeedback}
            />
          )}
        </div>
      </div>

      <CourseLessonModal
        course={activeCourse}
        completedLessonIds={completedLessonIds}
        onToggleLesson={handleToggleLesson}
        onOpenClassroom={handleContinueInClassroom}
        onClose={() => setActiveCourseId(null)}
      />
    </div>
  )
}
