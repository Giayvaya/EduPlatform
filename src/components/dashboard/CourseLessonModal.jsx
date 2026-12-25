import { useEffect, useRef } from 'react'
import { L, fill, useLang } from '../../lib/lang'
import { CATEGORY_NAMES } from '../../data/dashboardData'
import { CloseIcon, InfoIcon } from '../Icons'
import { CheckCircleIcon, ClockMetricIcon } from './DashboardIcons'
import './CourseLessonModal.css'

const TEXT = {
  close: L('ပိတ်ရန်', 'Close course workspace', '강좌 창 닫기'),
  done: L('နမူနာ သင်ခန်းစာ {total} ခုထဲက {done} ခု ပြီးပါပြီ', '{done} of {total} demo lessons completed', '예시 강의 {total}개 중 {done}개 완료'),
  notice: L(
    'ဒါက နမူနာပါ။ သင်ခန်းစာတွေကို ပြီးကြောင်း မှတ်ကြည့်လို့ရပါတယ်။ မှတ်တမ်းကို ဒီဘရောက်ဇာမှာပဲ သိမ်းပါတယ်။ ဗီဒီယိုနဲ့ PDF တွေကို နောက်မှ ချိတ်ဆက်ပေးပါမယ်။',
    'This is a demo. Mark any lesson to try progress tracking. It is saved only in this browser. Real videos and PDFs will be connected later.',
    '예시 화면입니다. 강의를 완료로 표시해 진도를 시험해 볼 수 있으며, 기록은 이 브라우저에만 저장됩니다. 실제 영상과 PDF는 나중에 연결합니다.',
  ),
  lessons: L('သင်ခန်းစာများ', 'Course Lessons', '강의 목록'),
  minutes: L('{minutes} မိနစ်', '{minutes} min', '{minutes}분'),
  completed: L('ပြီးပါပြီ', 'Completed', '완료'),
  mark: L('ပြီးကြောင်း မှတ်ရန်', 'Mark Done', '완료로 표시'),
  finish: L('ပြန်သွားရန်', 'Close', '닫기'),
  classroom: L('အွန်လိုင်း စာသင်ခန်းသို့', 'Enter Online Classroom', '온라인 강의실로 가기'),
  progress: L('တိုးတက်မှု', 'progress', '진도'),
  sample: L('နမူနာဆရာ - {name}', 'Sample Instructor: {name}', '예시 선생님: {name}'),
}

export default function CourseLessonModal({ course, completedLessonIds, onToggleLesson, onOpenClassroom, onClose }) {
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
            <span className="lesson-modal__category">
              {t(CATEGORY_NAMES[course.category] ?? course.category)}
            </span>
            <span className="lesson-modal__code">{course.code}</span>
          </div>
          <button type="button" className="lesson-modal__close" onClick={() => dialog.current.close()} aria-label={t(TEXT.close)}>
            <CloseIcon size={19} />
          </button>
        </div>

        <h2 id="lesson-modal-title" className="lesson-modal__title">
          {t(course.title)}
        </h2>
        <p className="lesson-modal__instructor">
          {fill(t(TEXT.sample), { name: course.instructor })}
        </p>

        <div className="lesson-modal__progress-card">
          <div className="lesson-modal__progress-row">
            <span>{fill(t(TEXT.done), { done: n(course.completedLessons), total: n(course.totalLessons) })}</span>
            <span className="lesson-modal__pct">{n(course.progressPercent)}%</span>
          </div>
          <div
            className="dashboard__bar"
            role="progressbar"
            aria-label={`${t(course.title)} ${t(TEXT.progress)}`}
            aria-valuenow={course.progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <span style={{ width: `${course.progressPercent}%` }} />
          </div>
        </div>

        <div className="lesson-modal__notice" role="note">
          <InfoIcon size={17} />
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
                  className={`btn lesson-modal__toggle-btn ${isCompleted ? 'btn-secondary' : 'btn-primary'}`}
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
          <button type="button" className="btn btn-secondary" onClick={() => dialog.current.close()}>
            {t(TEXT.finish)}
          </button>
          <button type="button" className="btn btn-primary" onClick={() => onOpenClassroom(course)}>
            {t(TEXT.classroom)}
          </button>
        </div>
      </div>
    </dialog>
  )
}
