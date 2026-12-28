import { useState } from 'react'
import { CheckCircleIcon, ClockMetricIcon } from '../dashboard/DashboardIcons'
import { L, fill, useLang } from '../../lib/lang'
import { ChevronDownIcon, PlayIcon } from './ClassroomIcons'
import './CurriculumSidebar.css'

const TEXT = {
  label: L('သင်ခန်းစာ စာရင်း', 'Lesson list', '강의 목록'),
  completed: L('ပြီးပါပြီ', 'Completed', '완료'),
  notCompleted: L('မပြီးသေးပါ', 'Not completed', '미완료'),
  curriculum: L('သင်ခန်းစာများ', 'Course content', '강의 구성'),
  chapters: L('အခန်း {count} ခန်း', '{count} chapters', '총 {count}장'),
  done: L('{total} ခုထဲက {done} ခု ပြီး', '{done}/{total} completed', '{done}/{total} 완료'),
  minutes: L('{minutes} မိနစ်', '{minutes} min', '{minutes}분'),
}

export default function CurriculumSidebar({
  chapters,
  activeLessonId,
  completedLessonIds,
  onSelectLesson,
}) {
  const { t, n } = useLang()
  // All chapters expanded by default so students immediately see the structure
  const [expandedChapters, setExpandedChapters] = useState(() =>
    chapters.map((chapter) => chapter.id),
  )

  const handleToggleChapter = (chapterId) => {
    setExpandedChapters((prev) =>
      prev.includes(chapterId)
        ? prev.filter((id) => id !== chapterId)
        : [...prev, chapterId],
    )
  }

  return (
    <aside className="curriculum-sidebar" aria-label={t(TEXT.label)}>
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
