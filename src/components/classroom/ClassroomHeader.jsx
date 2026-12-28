import { L, fill, useLang } from '../../lib/lang'
import { ChevronLeftIcon } from './ClassroomIcons'
import './ClassroomHeader.css'

const TEXT = {
  back: L('သင်တန်းသို့ ပြန်သွားရန်', 'Back to the course', '강좌로 돌아가기'),
  demo: L('နမူနာ စာသင်ခန်း', 'Sample classroom', '예시 강의실'),
  instructor: L('ဆရာ -', 'Teacher:', '선생님:'),
  progress: L('စုစုပေါင်း တိုးတက်မှု', 'Overall progress', '전체 진도'),
  done: L('သင်ခန်းစာ {total} ခုထဲက {done} ခု ပြီးပါပြီ', '{done} of {total} lessons completed', '강의 {total}개 중 {done}개 완료'),
}

export default function ClassroomHeader({
  course,
  completedCount,
  totalLessons,
  progressPercent,
  onBackToMyCourses,
}) {
  const { t, n } = useLang()

  return (
    <header className="classroom-header">
      <div className="classroom-header__inner">
        <div className="classroom-header__left">
          <button
            type="button"
            className="classroom-header__back-btn"
            onClick={onBackToMyCourses}
          >
            <ChevronLeftIcon size={16} />
            <span>{t(TEXT.back)}</span>
          </button>

          <div className="classroom-header__meta">
            <span className="classroom-header__category">{t(course.category)}</span>
            <span className="classroom-header__code">{course.code}</span>
            <span className="classroom-header__demo">{t(TEXT.demo)}</span>
          </div>

          <h1 className="classroom-header__title">{t(course.title)}</h1>
          <p className="classroom-header__instructor">
            {t(TEXT.instructor)} <strong>{course.instructorName}</strong>
          </p>
        </div>

        <div className="classroom-header__progress-card">
          <div className="classroom-header__progress-top">
            <span className="classroom-header__progress-label">
              {t(TEXT.progress)}
            </span>
            <span className="classroom-header__progress-pct">
              {n(progressPercent)}%
            </span>
          </div>

          <div
            className="classroom-progress-bar"
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={t(TEXT.progress)}
          >
            <div
              className="classroom-progress-bar__fill"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <p className="classroom-header__progress-count">
            {fill(t(TEXT.done), { done: n(completedCount), total: n(totalLessons) })}
          </p>
        </div>
      </div>
    </header>
  )
}
