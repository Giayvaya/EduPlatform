import { CheckCircleIcon, ClockMetricIcon } from '../dashboard/DashboardIcons'
import { L, fill, useLang } from '../../lib/lang'
import { ChevronLeftIcon, ChevronRightIcon } from './ClassroomIcons'
import './LessonDetails.css'

const TEXT = {
  previous: L('ရှေ့သင်ခန်းစာ', 'Previous Lesson', '이전 강의'),
  next: L('နောက်သင်ခန်းစာ', 'Next Lesson', '다음 강의'),
  completed: L('ပြီးပါပြီ', 'Completed', '완료됨'),
  mark: L('ပြီးပြီလို့ မှတ်မယ်', 'Mark as Completed', '완료로 표시'),
  duration: L('ကြာချိန် - {minutes} မိနစ်', 'Duration: {minutes} min', '길이: {minutes}분'),
  lessonDone: L('သင်ခန်းစာ ပြီးပါပြီ', 'Lesson Completed', '강의 완료'),
  studying: L('လေ့လာဆဲ', 'In Progress', '학습 중'),
  objectives: L('ဒီသင်ခန်းစာရဲ့ ရည်ရွယ်ချက်', 'Learning Objectives', '학습 목표'),
  instructor: L('ဆရာ', 'Instructor', '강사'),
  bio: L(
    'နမူနာအတွက် ထည့်ထားတဲ့ နာမည်ပါ။ တကယ့်ဆရာရဲ့ အချက်အလက်ကို နောက်ပိုင်းမှာ ထည့်ပေးပါမယ်။',
    'A sample name for this demo. Real instructor profiles will be added later.',
    '예시로 넣은 이름입니다. 실제 강사 소개는 나중에 추가합니다.',
  ),
}

export default function LessonDetails({
  course,
  lesson,
  isCompleted,
  hasPrevious,
  hasNext,
  onPrevious,
  onNext,
  onToggleComplete,
}) {
  const { t, n } = useLang()

  return (
    <section className="lesson-details-card" aria-labelledby="lesson-info-title">
      {/* Lesson Navigation & Completion Bar */}
      <div className="lesson-nav-bar">
        <div className="lesson-nav-bar__arrows">
          <button
            type="button"
            className="btn lesson-nav-bar__btn"
            onClick={onPrevious}
            disabled={!hasPrevious}
          >
            <ChevronLeftIcon size={16} />
            <span>{t(TEXT.previous)}</span>
          </button>

          <button
            type="button"
            className="btn lesson-nav-bar__btn"
            onClick={onNext}
            disabled={!hasNext}
          >
            <span>{t(TEXT.next)}</span>
            <ChevronRightIcon size={16} />
          </button>
        </div>

        <button
          type="button"
          className={`btn lesson-nav-bar__complete-btn ${
            isCompleted ? 'lesson-nav-bar__complete-btn--done' : 'btn-primary'
          }`}
          onClick={onToggleComplete}
          aria-pressed={isCompleted}
        >
          <CheckCircleIcon size={16} />
          <span>{t(isCompleted ? TEXT.completed : TEXT.mark)}</span>
        </button>
      </div>

      {/* Lesson Metadata & Description */}
      <div className="lesson-details__body">
        <div className="lesson-details__meta-row">
          <span className="lesson-details__duration">
            <ClockMetricIcon size={15} />
            {fill(t(TEXT.duration), { minutes: n(lesson.minutes) })}
          </span>
          <span
            className={`lesson-details__status-pill ${
              isCompleted ? 'lesson-details__status-pill--done' : ''
            }`}
          >
            {t(isCompleted ? TEXT.lessonDone : TEXT.studying)}
          </span>
        </div>

        <h2 id="lesson-info-title" className="lesson-details__title">
          {t(lesson.title)}
        </h2>
        <p className="lesson-details__description">{t(lesson.description)}</p>

        {/* Learning Objectives */}
        {lesson.objectives && lesson.objectives.length > 0 && (
          <div className="lesson-details__objectives">
            <h3>{t(TEXT.objectives)}</h3>
            <ul>
              {lesson.objectives.map((objective, idx) => (
                <li key={idx}>
                  <span className="lesson-details__bullet" aria-hidden="true" />
                  <span>{t(objective)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Instructor Information */}
        <div className="lesson-details__instructor-box">
          <div className="lesson-details__instructor-avatar" aria-hidden="true">
            {course.instructorName.charAt(0)}
          </div>
          <div>
            <span className="lesson-details__instructor-label">{t(TEXT.instructor)}</span>
            <p className="lesson-details__instructor-name">
              {course.instructorName}
            </p>
            <p className="lesson-details__instructor-bio">
              {course.instructorRole && `${t(course.instructorRole)} • `}
              {t(TEXT.bio)}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
