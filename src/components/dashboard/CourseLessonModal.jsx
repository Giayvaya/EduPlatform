import { useEffect, useRef } from 'react'
import { L, fill, useLang } from '../../lib/lang'
import Icon from '../Icons'
import { Category, ProgressBar, SampleInstructor } from './CourseProgress'
import { CheckCircleIcon, ClockMetricIcon } from './DashboardIcons'
import './CourseLessonModal.css'

const TEXT = {
  close: L('ပိတ်ရန်', 'Close course workspace', '강좌 창 닫기'),
  done: L('နမူနာ သင်ခန်းစာ {total} ခုအနက် {done} ခု ပြီးသည်', '{done} of {total} demo lessons completed', '예시 강의 {total}개 중 {done}개 완료'),
  notice: L(
    'ဤသည်မှာ နမူနာ ဖြစ်သည်။ သင်ခန်းစာကို ပြီးကြောင်း မှတ်ကြည့်နိုင်သည်။ မှတ်တမ်းကို ဤဖုန်း သို့မဟုတ် ကွန်ပျူတာတွင်သာ သိမ်းသည်။ ဗီဒီယိုနှင့် PDF ကို နောက်မှ ချိတ်ဆက်မည်။',
    'This is a demo. Mark any lesson to try progress tracking. It is saved only in this browser. Real videos and PDFs will be connected later.',
    '예시 화면입니다. 강의를 완료로 표시해 진도를 시험해 볼 수 있으며, 기록은 이 브라우저에만 저장됩니다. 실제 영상과 PDF는 나중에 연결합니다.',
  ),
  lessons: L('သင်ခန်းစာများ', 'Course Lessons', '강의 목록'),
  minutes: L('{minutes} မိနစ်', '{minutes} min', '{minutes}분'),
  completed: L('ပြီးပါပြီ', 'Completed', '완료'),
  mark: L('ပြီးကြောင်း မှတ်ရန်', 'Mark Done', '완료로 표시'),
  finish: L('ပြန်သွားရန်', 'Done', '확인'),
}

export default function CourseLessonModal({ course, completedLessonIds, onToggleLesson, onClose }) {
  const { t, n } = useLang()
  const dialog = useRef(null)

  // The browser's own dialog keeps the keyboard inside, closes with Escape
  // and gives the focus back afterwards.
  useEffect(() => {
    dialog.current.showModal()
  }, [])

  return (
    <dialog
      ref={dialog}
      className="lesson-modal__panel"
      aria-labelledby="lesson-modal-title"
      onClose={onClose}
      onClick={(event) => event.target === dialog.current && dialog.current.close()}
    >
      <div className="lesson-modal__inside">
        <div className="lesson-modal__header">
          <div className="lesson-modal__tags">
            <span className={`pastel-tag pastel-tag--${course.thumbnailTheme}`}>
              <Category name={course.category} />
            </span>
            <span className="lesson-modal__code">{course.code}</span>
          </div>
          <button type="button" className="lesson-modal__close" onClick={() => dialog.current.close()} aria-label={t(TEXT.close)}>
            <Icon name="close" size={19} />
          </button>
        </div>

        <h2 id="lesson-modal-title" className="lesson-modal__title">
          {t(course.title)}
        </h2>
        <p className="lesson-modal__instructor">
          <SampleInstructor name={course.instructor} />
        </p>

        <div className="lesson-modal__progress-card">
          <div className="lesson-modal__progress-row">
            <span>{fill(t(TEXT.done), { done: n(course.completedLessons), total: n(course.totalLessons) })}</span>
            <span className="lesson-modal__pct">{n(course.progressPercent)}%</span>
          </div>
          <ProgressBar course={course} />
        </div>

        <div className="lesson-modal__notice" role="note">
          <Icon name="help" size={17} />
          <p>{t(TEXT.notice)}</p>
        </div>

        <h3 className="lesson-modal__list-heading">{t(TEXT.lessons)}</h3>
        <ol className="lesson-modal__list">
          {course.lessons.map((lesson, index) => {
            const isCompleted = completedLessonIds.includes(lesson.id)
            return (
              <li key={lesson.id} className={`lesson-modal__item ${isCompleted ? 'lesson-modal__item--done' : ''}`}>
                <div className="lesson-modal__item-info">
                  <span className="lesson-modal__item-title">
                    {n(index + 1)}. {t(lesson.title)}
                  </span>
                  <span className="lesson-modal__item-duration">
                    <ClockMetricIcon size={13} />
                    {fill(t(TEXT.minutes), { minutes: n(lesson.minutes) })}
                  </span>
                </div>
                <button
                  type="button"
                  className={`btn lesson-modal__toggle-btn ${isCompleted ? 'dash-btn-sage' : 'btn-primary'}`}
                  onClick={() => onToggleLesson(lesson.id)}
                  aria-pressed={isCompleted}
                >
                  <CheckCircleIcon size={15} />
                  {t(isCompleted ? TEXT.completed : TEXT.mark)}
                </button>
              </li>
            )
          })}
        </ol>

        <div className="lesson-modal__footer">
          <button type="button" className="btn btn-primary" onClick={() => dialog.current.close()}>
            {t(TEXT.finish)}
          </button>
        </div>
      </div>
    </dialog>
  )
}
