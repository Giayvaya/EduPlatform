import { useState } from 'react'
import { CheckCircleIcon, ClockMetricIcon } from '../dashboard/DashboardIcons'
import { L, fill, useLang } from '../../lib/lang'
import { ChevronDownIcon, PlayIcon } from './ClassroomIcons'
import './CurriculumSidebar.css'

const TEXT = {
  label: L('သင်ခန်းစာစာရင်း', 'Course curriculum', '강의 목록'),
  progress: L('သင်တန်း တိုးတက်မှု', 'Course Progress', '강좌 진도'),
  total: L('စုစုပေါင်း', 'Total', '전체'),
  completed: L('ပြီးပါပြီ', 'Completed', '완료'),
  notCompleted: L('မပြီးသေးပါ', 'Not completed', '미완료'),
  remaining: L('ကျန်', 'Remaining', '남음'),
  curriculum: L('သင်ခန်းစာများ', 'Course Curriculum', '강의 구성'),
  chapters: L('အခန်း {count} ခန်း', '{count} chapters', '{count}개 장'),
  done: L('{total} ခုထဲက {done} ခု ပြီး', '{done}/{total} completed', '{done}/{total} 완료'),
  minutes: L('{minutes} မိနစ်', '{minutes} min', '{minutes}분'),
}

export default function CurriculumSidebar({
  chapters,
  activeLessonId,
  completedLessonIds,
  totalLessons,
  completedCount,
  progressPercent,
  onSelectLesson,
}) {
  const { t, n } = useLang()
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
    <aside className="curriculum-sidebar" aria-label={t(TEXT.label)}>
      {/* Course Progress Summary Card */}
      <div className="curriculum-progress-card">
        <div className="curriculum-progress-card__top">
          <h2 className="curriculum-progress-card__title">{t(TEXT.progress)}</h2>
          <span className="curriculum-progress-card__pct">
            {n(progressPercent)}%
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
            <span className="curriculum-stat__num">{n(totalLessons)}</span>
            <span className="curriculum-stat__label">{t(TEXT.total)}</span>
          </div>
          <div className="curriculum-stat curriculum-stat--sage">
            <span className="curriculum-stat__num">{n(completedCount)}</span>
            <span className="curriculum-stat__label">{t(TEXT.completed)}</span>
          </div>
          <div className="curriculum-stat curriculum-stat--peach">
            <span className="curriculum-stat__num">{n(remainingLessons)}</span>
            <span className="curriculum-stat__label">{t(TEXT.remaining)}</span>
          </div>
        </div>
      </div>

      {/* Expandable Chapters & Lessons */}
      <div className="curriculum-list-card">
        <div className="curriculum-list-card__header">
          <h2>{t(TEXT.curriculum)}</h2>
          <span>{fill(t(TEXT.chapters), { count: n(chapters.length) })}</span>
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
                      {t(chapter.title)}
                    </span>
                    <span className="curriculum-chapter__count">
                      {fill(t(TEXT.done), {
                        done: n(chapterDoneCount),
                        total: n(chapter.lessons.length),
                      })}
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
                              role="img"
                              aria-label={t(isCompleted ? TEXT.completed : TEXT.notCompleted)}
                            >
                              {isCompleted ? (
                                <CheckCircleIcon size={16} />
                              ) : (
                                <PlayIcon size={12} />
                              )}
                            </span>

                            <div className="curriculum-lesson__body">
                              <span className="curriculum-lesson__title">
                                {t(lesson.title)}
                              </span>
                              <span className="curriculum-lesson__duration">
                                <ClockMetricIcon size={12} />
                                {fill(t(TEXT.minutes), { minutes: n(lesson.minutes) })}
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
