import { useState } from 'react'
import { CheckCircleIcon, ClockMetricIcon } from '../dashboard/DashboardIcons'
import { ChevronDownIcon, PlayIcon } from './ClassroomIcons'
import './CurriculumSidebar.css'

export default function CurriculumSidebar({
  chapters,
  activeLessonId,
  completedLessonIds,
  totalLessons,
  completedCount,
  progressPercent,
  onSelectLesson,
}) {
  // All chapters expanded by default so students immediately see the structure
  const [expandedChapters, setExpandedChapters] = useState(() =>
    chapters.map((chapter) => chapter.id),
  )

  const remainingLessons = Math.max(0, totalLessons - completedCount)

  const handleToggleChapter = (chapterId) => {
    setExpandedChapters((prev) =>
      prev.includes(chapterId)
        ? prev.filter((id) => id !== chapterId)
        : [...prev, chapterId],
    )
  }

  return (
    <aside className="curriculum-sidebar" aria-label="Course curriculum">
      {/* Course Progress Summary Card */}
      <div className="curriculum-progress-card">
        <div className="curriculum-progress-card__top">
          <h2 className="curriculum-progress-card__title">Course Progress</h2>
          <span className="curriculum-progress-card__pct">
            {progressPercent}%
          </span>
        </div>

        <div
          className="classroom-progress-bar classroom-progress-bar--light"
          role="progressbar"
          aria-valuenow={progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="classroom-progress-bar__fill classroom-progress-bar__fill--lavender"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="curriculum-progress-card__stats">
          <div className="curriculum-stat curriculum-stat--powder">
            <span className="curriculum-stat__num">{totalLessons}</span>
            <span className="curriculum-stat__label">Total</span>
          </div>
          <div className="curriculum-stat curriculum-stat--sage">
            <span className="curriculum-stat__num">{completedCount}</span>
            <span className="curriculum-stat__label">Completed</span>
          </div>
          <div className="curriculum-stat curriculum-stat--peach">
            <span className="curriculum-stat__num">{remainingLessons}</span>
            <span className="curriculum-stat__label">Remaining</span>
          </div>
        </div>
      </div>

      {/* Expandable Chapters & Lessons */}
      <div className="curriculum-list-card">
        <div className="curriculum-list-card__header">
          <h2>Course Curriculum</h2>
          <span>{chapters.length} chapters</span>
        </div>

        <div className="curriculum-chapters">
          {chapters.map((chapter) => {
            const isExpanded = expandedChapters.includes(chapter.id)
            const chapterDoneCount = chapter.lessons.filter((lesson) =>
              completedLessonIds.includes(lesson.id),
            ).length

            return (
              <div key={chapter.id} className="curriculum-chapter">
                <button
                  type="button"
                  className="curriculum-chapter__toggle"
                  onClick={() => handleToggleChapter(chapter.id)}
                  aria-expanded={isExpanded}
                >
                  <div className="curriculum-chapter__heading">
                    <span className="curriculum-chapter__title">
                      {chapter.title}
                    </span>
                    <span className="curriculum-chapter__count">
                      {chapterDoneCount}/{chapter.lessons.length} completed
                    </span>
                  </div>
                  <span
                    className={`curriculum-chapter__chevron ${
                      isExpanded ? 'curriculum-chapter__chevron--open' : ''
                    }`}
                  >
                    <ChevronDownIcon size={17} />
                  </span>
                </button>

                {isExpanded && (
                  <ul className="curriculum-lessons">
                    {chapter.lessons.map((lesson) => {
                      const isActive = lesson.id === activeLessonId
                      const isCompleted = completedLessonIds.includes(lesson.id)

                      return (
                        <li key={lesson.id}>
                          <button
                            type="button"
                            className={`curriculum-lesson ${
                              isActive ? 'curriculum-lesson--active' : ''
                            } ${
                              isCompleted ? 'curriculum-lesson--completed' : ''
                            }`}
                            onClick={() => onSelectLesson(lesson.id)}
                            aria-current={isActive ? 'step' : undefined}
                          >
                            <span
                              className={`curriculum-lesson__status ${
                                isCompleted
                                  ? 'curriculum-lesson__status--done'
                                  : ''
                              }`}
                              aria-label={
                                isCompleted ? 'Completed' : 'Not completed'
                              }
                            >
                              {isCompleted ? (
                                <CheckCircleIcon size={16} />
                              ) : (
                                <PlayIcon size={12} />
                              )}
                            </span>

                            <div className="curriculum-lesson__body">
                              <span className="curriculum-lesson__title">
                                {lesson.title}
                              </span>
                              <span className="curriculum-lesson__duration">
                                <ClockMetricIcon size={12} />
                                {lesson.duration}
                              </span>
                            </div>
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </aside>
  )
}
