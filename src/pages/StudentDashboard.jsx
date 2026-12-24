import { useEffect, useState } from 'react'
import ContinueLearning from '../components/dashboard/ContinueLearning'
import CourseLessonModal from '../components/dashboard/CourseLessonModal'
import { NotesPlaceholderView, SettingsPlaceholderView } from '../components/dashboard/DashboardPlaceholderViews'
import DashboardSidebar from '../components/dashboard/DashboardSidebar'
import MyCoursesSection from '../components/dashboard/MyCoursesSection'
import RecentActivity from '../components/dashboard/RecentActivity'
import StatsOverview from '../components/dashboard/StatsOverview'
import UpcomingSchedule from '../components/dashboard/UpcomingSchedule'
import WeeklyStudyChart from '../components/dashboard/WeeklyStudyChart'
import WelcomeBanner from '../components/dashboard/WelcomeBanner'
import {
  DASHBOARD_STORAGE_KEYS,
  DEMO_ACHIEVEMENTS_COUNT,
  DEMO_STUDENT,
  ENROLLED_COURSES,
  RECENT_ACTIVITY,
  UPCOMING_SCHEDULE,
  WEEKLY_STUDY_HOURS,
} from '../data/dashboardData'
import './StudentDashboard.css'

const completedIds = (items) => items.filter((item) => item.defaultCompleted).map((item) => item.id)
const DEFAULT_LESSONS = completedIds(ENROLLED_COURSES.flatMap((course) => course.lessons))
const DEFAULT_SESSIONS = completedIds(UPCOMING_SCHEDULE)

/** A list of ids that stays in this browser between visits. */
function useStoredIds(storageKey, fallback) {
  const [ids, setIds] = useState(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(storageKey))
      return Array.isArray(saved) ? saved : fallback
    } catch {
      return fallback
    }
  })
  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(ids))
    } catch {
      // Private browsing can block storage. The marks then last one visit.
    }
  }, [storageKey, ids])
  const toggle = (id) => setIds((before) => (before.includes(id) ? before.filter((item) => item !== id) : [...before, id]))
  return [ids, toggle, () => setIds(fallback)]
}

export default function StudentDashboard() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [activeCourseId, setActiveCourseId] = useState(null)
  const [wasReset, setWasReset] = useState(false)
  const [lessonIds, toggleLesson, resetLessons] = useStoredIds(DASHBOARD_STORAGE_KEYS.COMPLETED_LESSONS, DEFAULT_LESSONS)
  const [sessionIds, toggleSession, resetSessions] = useStoredIds(DASHBOARD_STORAGE_KEYS.COMPLETED_SESSIONS, DEFAULT_SESSIONS)

  const courses = ENROLLED_COURSES.map((course) => {
    const completedLessons = course.lessons.filter((lesson) => lessonIds.includes(lesson.id)).length
    return {
      ...course,
      completedLessons,
      totalLessons: course.lessons.length,
      progressPercent: Math.round((completedLessons / course.lessons.length) * 100),
    }
  })
  const sum = (items, key) => items.reduce((total, item) => total + item[key], 0)
  const activeCourse = courses.find((course) => course.id === activeCourseId)
  const openCourse = (course) => setActiveCourseId(course.id)

  const selectTab = (tabId) => {
    setActiveTab(tabId)
    setWasReset(false)
    window.scrollTo(0, 0)
  }

  const schedule = { sessions: UPCOMING_SCHEDULE, completedSessionIds: sessionIds, onToggleSession: toggleSession }

  return (
    <div className="student-dashboard">
      <DashboardSidebar
        activeTab={activeTab}
        onSelectTab={selectTab}
        onBackToHome={() => (window.location.hash = '#/')}
        mobileOpen={mobileMenuOpen}
        onToggleMobile={setMobileMenuOpen}
        studentName={DEMO_STUDENT.firstName}
      />

      <main id="main" tabIndex={-1} className="student-dashboard__content">
        <div className="student-dashboard__inner">
          {activeTab === 'dashboard' && (
            <>
              <WelcomeBanner studentName={DEMO_STUDENT.firstName} onOpenCourses={() => selectTab('courses')} />
              <StatsOverview
                enrolledCount={courses.length}
                completedLessonsCount={sum(courses, 'completedLessons')}
                totalLessonsCount={sum(courses, 'totalLessons')}
                weeklyHoursTotal={sum(WEEKLY_STUDY_HOURS, 'hours')}
                achievementsCount={DEMO_ACHIEVEMENTS_COUNT}
              />
              <ContinueLearning courses={courses} onContinueCourse={openCourse} />
              <MyCoursesSection courses={courses} onOpenCourseDetails={openCourse} />
              <div className="student-dashboard__two-col">
                <WeeklyStudyChart data={WEEKLY_STUDY_HOURS} />
                <RecentActivity activities={RECENT_ACTIVITY} />
              </div>
              <UpcomingSchedule {...schedule} />
            </>
          )}
          {activeTab === 'courses' && <MyCoursesSection heading="h1" courses={courses} onOpenCourseDetails={openCourse} />}
          {activeTab === 'schedule' && <UpcomingSchedule heading="h1" {...schedule} />}
          {activeTab === 'notes' && <NotesPlaceholderView />}
          {activeTab === 'settings' && (
            <SettingsPlaceholderView
              studentName={DEMO_STUDENT.firstName}
              wasReset={wasReset}
              onResetDemoData={() => {
                resetLessons()
                resetSessions()
                setWasReset(true)
              }}
            />
          )}
        </div>
      </main>

      {activeCourse && (
        <CourseLessonModal
          course={activeCourse}
          completedLessonIds={lessonIds}
          onToggleLesson={toggleLesson}
          onClose={() => setActiveCourseId(null)}
        />
      )}
    </div>
  )
}
