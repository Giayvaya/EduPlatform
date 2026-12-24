import { useEffect, useMemo, useState } from 'react'
import ClassroomHeader from '../components/classroom/ClassroomHeader'
import VideoLessonPlayer from '../components/classroom/VideoLessonPlayer'
import CurriculumSidebar from '../components/classroom/CurriculumSidebar'
import LessonDetails from '../components/classroom/LessonDetails'
import CourseMaterials from '../components/classroom/CourseMaterials'
import LessonNotes from '../components/classroom/LessonNotes'
import { InfoIcon } from '../components/Icons'
import {
  CLASSROOM_STORAGE_KEYS,
  getClassroomCourseById,
  getFlatLessons,
} from '../data/classroomData'
import { ENROLLED_COURSES } from '../data/dashboardData'
import './ClassroomPage.css'

function getDefaultCompletedLessonIds() {
  return ENROLLED_COURSES.flatMap((course) =>
    course.lessons
      .filter((lesson) => lesson.defaultCompleted)
      .map((lesson) => lesson.id),
  )
}

function loadStoredArray(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? [...new Set(parsed)] : fallback
  } catch {
    return fallback
  }
}

function loadStoredNotes() {
  try {
    const raw = window.localStorage.getItem(CLASSROOM_STORAGE_KEYS.LESSON_NOTES)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

export default function ClassroomPage({
  courseId,
  lessonId,
  onSelectLessonRoute,
  onBackToMyCourses,
  onBackToCatalog,
}) {
  const course = useMemo(() => getClassroomCourseById(courseId), [courseId])
  const flatLessons = useMemo(() => getFlatLessons(course), [course])

  const [completedLessonIds, setCompletedLessonIds] = useState(() =>
    loadStoredArray(
      CLASSROOM_STORAGE_KEYS.COMPLETED_LESSONS,
      getDefaultCompletedLessonIds(),
    ),
  )

  const [notesByKey, setNotesByKey] = useState(loadStoredNotes)

  // Persist completed lessons (deduplicated) in localStorage
  useEffect(() => {
    try {
      const uniqueIds = [...new Set(completedLessonIds)]
      window.localStorage.setItem(
        CLASSROOM_STORAGE_KEYS.COMPLETED_LESSONS,
        JSON.stringify(uniqueIds),
      )
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
  }, [completedLessonIds])

  // Persist personal notes in localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(
        CLASSROOM_STORAGE_KEYS.LESSON_NOTES,
        JSON.stringify(notesByKey),
      )
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
  }, [notesByKey])

  // Graceful handling for invalid course URLs
  if (!course || flatLessons.length === 0) {
    return (
      <div className="classroom-page">
        <div className="classroom-not-found">
          <div className="classroom-not-found__card">
            <span className="classroom-not-found__tag">Classroom Notice</span>
            <h1>Course Not Found</h1>
            <p>
              We couldn&apos;t find a course matching{' '}
              <code>{courseId || '(empty)'}</code>. It may have been moved or
              the link may be invalid.
            </p>
            <div className="classroom-not-found__actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={onBackToMyCourses}
              >
                Back to My Courses
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onBackToCatalog}
              >
                Browse Course Catalog
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Resolve current lesson; fall back gracefully if lessonId in URL is invalid
  const requestedIndex = lessonId
    ? flatLessons.findIndex((item) => item.id === lessonId)
    : 0
  const isInvalidLessonUrl = Boolean(lessonId) && requestedIndex === -1
  const activeIndex = requestedIndex >= 0 ? requestedIndex : 0
  const activeLesson = flatLessons[activeIndex]

  // Course progress (deduplicated against this course's lessons)
  const totalLessons = flatLessons.length
  const completedCount = flatLessons.filter((lesson) =>
    completedLessonIds.includes(lesson.id),
  ).length
  const progressPercent =
    totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0

  const isCurrentLessonCompleted = completedLessonIds.includes(activeLesson.id)
  const hasPrevious = activeIndex > 0
  const hasNext = activeIndex < flatLessons.length - 1

  const handleSelectLesson = (nextLessonId) => {
    onSelectLessonRoute(course.id, nextLessonId)
  }

  const handlePreviousLesson = () => {
    if (!hasPrevious) return
    handleSelectLesson(flatLessons[activeIndex - 1].id)
  }

  const handleNextLesson = () => {
    if (!hasNext) return
    handleSelectLesson(flatLessons[activeIndex + 1].id)
  }

  const handleToggleComplete = () => {
    setCompletedLessonIds((prev) => {
      const exists = prev.includes(activeLesson.id)
      if (exists) {
        return prev.filter((id) => id !== activeLesson.id)
      }
      return [...new Set([...prev, activeLesson.id])]
    })
  }

  // Personal notes scoped to current course + lesson
  const noteKey = `${course.id}::${activeLesson.id}`
  const currentLessonNotes = notesByKey[noteKey] || []

  const formatNoteTimestamp = () =>
    new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date())

  const handleAddNote = (content) => {
    const newNote = {
      id: `note-${Date.now()}`,
      content,
      updatedAt: formatNoteTimestamp(),
    }
    setNotesByKey((prev) => ({
      ...prev,
      [noteKey]: [newNote, ...(prev[noteKey] || [])],
    }))
  }

  const handleUpdateNote = (noteId, content) => {
    setNotesByKey((prev) => ({
      ...prev,
      [noteKey]: (prev[noteKey] || []).map((note) =>
        note.id === noteId
          ? { ...note, content, updatedAt: formatNoteTimestamp() }
          : note,
      ),
    }))
  }

  const handleDeleteNote = (noteId) => {
    setNotesByKey((prev) => ({
      ...prev,
      [noteKey]: (prev[noteKey] || []).filter((note) => note.id !== noteId),
    }))
  }

  return (
    <div className="classroom-page">
      <ClassroomHeader
        course={course}
        completedCount={completedCount}
        totalLessons={totalLessons}
        progressPercent={progressPercent}
        onBackToMyCourses={onBackToMyCourses}
      />

      <main className="classroom-main">
        <div className="classroom-main__inner">
          {isInvalidLessonUrl && (
            <div className="classroom-url-warning" role="status">
              <InfoIcon size={17} />
              <span>
                The requested lesson link wasn&apos;t found in this course.
                Showing the first lesson instead.
              </span>
            </div>
          )}

          <div className="classroom-grid">
            {/* Left / Primary Column: Video, Details, Materials, Personal Notes */}
            <div className="classroom-primary">
              {/* Key resets video player state cleanly when switching lessons */}
              <VideoLessonPlayer key={activeLesson.id} lesson={activeLesson} />

              <LessonDetails
                course={course}
                lesson={activeLesson}
                isCompleted={isCurrentLessonCompleted}
                hasPrevious={hasPrevious}
                hasNext={hasNext}
                onPrevious={handlePreviousLesson}
                onNext={handleNextLesson}
                onToggleComplete={handleToggleComplete}
              />

              <CourseMaterials materials={course.materials} />

              <LessonNotes
                key={noteKey}
                lessonTitle={activeLesson.title}
                notes={currentLessonNotes}
                onAddNote={handleAddNote}
                onUpdateNote={handleUpdateNote}
                onDeleteNote={handleDeleteNote}
              />
            </div>

            {/* Right Column: Course Progress & Expandable Curriculum Sidebar */}
            <CurriculumSidebar
              chapters={course.chapters}
              activeLessonId={activeLesson.id}
              completedLessonIds={completedLessonIds}
              totalLessons={totalLessons}
              completedCount={completedCount}
              progressPercent={progressPercent}
              onSelectLesson={handleSelectLesson}
            />
          </div>
        </div>
      </main>
    </div>
  )
}
