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
import Fill from '../components/Fill'
import { L, useLang } from '../lib/lang'
import './ClassroomPage.css'

const TEXT = {
  tag: L('အသိပေးချက်', 'Classroom Notice', '강의실 안내'),
  missing: L('သင်တန်းကို ရှာမတွေ့ပါ', 'Course Not Found', '강좌를 찾을 수 없습니다'),
  missingBody: L(
    '{id} ဆိုတဲ့ သင်တန်း မရှိပါ။ နေရာပြောင်းသွားတာ ဒါမှမဟုတ် လင့်ခ်မှားနေတာ ဖြစ်နိုင်ပါတယ်။',
    'We couldn’t find a course matching {id}. It may have been moved or the link may be invalid.',
    '{id}에 해당하는 강좌가 없습니다. 옮겨졌거나 주소가 잘못되었을 수 있습니다.',
  ),
  mine: L('ကိုယ့်သင်တန်းများသို့ ပြန်သွားရန်', 'Back to My Courses', '내 강좌로 돌아가기'),
  catalog: L('သင်တန်းစာရင်း ကြည့်ရန်', 'Browse Course Catalog', '강좌 목록 보기'),
  badLesson: L(
    'လင့်ခ်ထဲက သင်ခန်းစာကို ဒီသင်တန်းမှာ ရှာမတွေ့လို့ ပထမဆုံး သင်ခန်းစာကို ပြထားပါတယ်။',
    'The requested lesson link wasn’t found in this course. Showing the first lesson instead.',
    '주소에 적힌 강의를 이 강좌에서 찾지 못해 첫 강의를 보여 드립니다.',
  ),
}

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
  const { t } = useLang()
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
            <span className="classroom-not-found__tag">{t(TEXT.tag)}</span>
            <h1>{t(TEXT.missing)}</h1>
            <p>
              <Fill
                text={t(TEXT.missingBody)}
                values={{ id: <code>{courseId || '—'}</code> }}
              />
            </p>
            <div className="classroom-not-found__actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={onBackToMyCourses}
              >
                {t(TEXT.mine)}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onBackToCatalog}
              >
                {t(TEXT.catalog)}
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

  const handleAddNote = (content) => {
    const newNote = {
      id: `note-${Date.now()}`,
      content,
      updatedAt: new Date().toISOString(),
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
          ? { ...note, content, updatedAt: new Date().toISOString() }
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

      <div className="classroom-main">
        <div className="classroom-main__inner">
          {isInvalidLessonUrl && (
            <div className="classroom-url-warning" role="status">
              <InfoIcon size={17} />
              <span>{t(TEXT.badLesson)}</span>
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
      </div>
    </div>
  )
}
