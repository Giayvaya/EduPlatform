import { useEffect } from 'react'
import { CATEGORY_NAMES } from '../data/dashboardData'
import { DIFFICULTY_NAMES } from '../data/coursesData'
import { L, useLang } from '../lib/lang'
import { ClockSmallIcon, CloseIcon, InfoIcon } from './Icons'
import './CoursePreviewModal.css'

const TEXT = {
  demo: L('နမူနာ', 'Demo Preview', '예시 미리보기'),
  close: L('ပိတ်ရန်', 'Close', '닫기'),
  instructor: L('ဆရာ -', 'Instructor:', '강사:'),
  notice: L('နမူနာ ဖြစ်ပါတယ် -', 'Demo Content Notice:', '예시 안내:'),
  noticeBody: L(
    'ဒါက သင်တန်းစာမျက်နှာ ဘယ်လိုပုံစံလဲဆိုတာ ပြထားတဲ့ နမူနာပါ။ တကယ့်ဆရာ၊ ဗီဒီယို၊ PDF၊ ဉာဏ်စမ်းနဲ့ သင်တန်းစာရင်းသွင်းခြင်းကို နောက်ပိုင်းမှာ ထည့်ပေးပါမယ်။',
    'This is a sample course placeholder for catalog preview. Real instructor profiles, video lectures, downloadable PDFs, quizzes, and student enrollment will be connected in upcoming phases.',
    '강좌 화면을 보여 주기 위한 예시입니다. 실제 강사 소개, 영상 강의, PDF, 퀴즈, 수강 신청은 이후 단계에서 연결합니다.',
  ),
  overview: L('သင်တန်းအကြောင်း', 'Course Overview', '강좌 소개'),
  syllabus: L('သင်ခန်းစာ အစီအစဉ်', 'Planned Syllabus Structure', '예정된 강의 구성'),
  soon: L('သင်ခန်းစာနဲ့ PDF တွေ မကြာခင် လာပါမယ်', 'Lessons & PDFs coming soon', '강의와 PDF 준비 중'),
  status: L(
    'အွန်လိုင်း စာသင်ခန်းထဲဝင်ပြီး သင်ခန်းစာတွေကို စမ်းကြည့်နိုင်ပါတယ်။',
    'Demo course preview — open in the classroom to test lessons.',
    '예시 강좌입니다. 강의실에서 강의를 체험해 보세요.',
  ),
  open: L('စာသင်ခန်းထဲ ဝင်မယ်', 'Open in Classroom', '강의실에서 열기'),
}

export default function CoursePreviewModal({
  course,
  onClose,
  onOpenClassroom,
}) {
  const { t } = useLang()

  useEffect(() => {
    if (!course) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [course, onClose])

  if (!course) return null

  return (
    <div
      className="course-modal__backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="course-modal-title"
      onClick={onClose}
    >
      <div
        className="course-modal__panel"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="course-modal__header">
          <div className="course-modal__badges">
            <span className="course-modal__badge">
              {t(CATEGORY_NAMES[course.category] ?? course.category)}
            </span>
            <span className="course-modal__badge course-modal__badge--outline">
              {t(DIFFICULTY_NAMES[course.difficulty])}
            </span>
            <span className="course-modal__badge course-modal__badge--demo">
              {t(TEXT.demo)}
            </span>
          </div>

          <button
            type="button"
            className="course-modal__close"
            onClick={onClose}
            aria-label={t(TEXT.close)}
          >
            <CloseIcon size={20} />
          </button>
        </div>

        <h2 id="course-modal-title" className="course-modal__title">
          {t(course.title)}
        </h2>

        <div className="course-modal__meta">
          <span>
            <strong>{t(TEXT.instructor)}</strong> {course.instructor.name}
          </span>
          <span className="course-modal__duration">
            <ClockSmallIcon size={15} />
            {t(course.duration)}
          </span>
        </div>

        <div className="course-modal__notice" role="note">
          <InfoIcon size={18} />
          <p>
            <strong>{t(TEXT.notice)}</strong> {t(TEXT.noticeBody)}
          </p>
        </div>

        <div className="course-modal__section">
          <h3>{t(TEXT.overview)}</h3>
          <p>{t(course.fullDescription)}</p>
        </div>

        <div className="course-modal__section">
          <h3>{t(TEXT.syllabus)}</h3>
          <ul className="course-modal__syllabus">
            {course.sections.map((section) => (
              <li key={section.id} className="course-modal__syllabus-item">
                <span>{t(section.title)}</span>
                <span className="course-modal__syllabus-tag">{t(TEXT.soon)}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="course-modal__footer">
          <span className="course-modal__status">{t(TEXT.status)}</span>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
            >
              {t(TEXT.close)}
            </button>
            {onOpenClassroom && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  onClose()
                  onOpenClassroom(course.id)
                }}
              >
                {t(TEXT.open)}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
