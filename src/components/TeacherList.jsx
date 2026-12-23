import { findExam } from '../data/courses'
import { TEACHER_SLOTS } from '../data/info'
import { L, useLang } from '../lib/lang'

const TEXT = {
  pending: L('ဆရာ ရွေးချယ်ဆဲ', 'Teacher to be announced', '선생님 섭외 중'),
  shows: L('အတည်ပြုပြီးမှ ဖော်ပြမည့်အချက်', 'Shown once verified', '확인 후 공개할 정보'),
}

export default function TeacherList() {
  const { t } = useLang()
  return (
    <div className="teacher-grid">
      {TEACHER_SLOTS.map((slot) => (
        <div key={slot.exam} className={`teacher teacher--${slot.exam}`}>
          <div className="teacher__text">
            <h3>{t(findExam(slot.exam).name)}</h3>
            <p>{t(TEXT.pending)}</p>
            <p className="small">
              {t(TEXT.shows)}: {t(slot.needs)}
            </p>
          </div>
          <span className="teacher__mark" aria-hidden="true">
            {slot.mark}
          </span>
        </div>
      ))}
    </div>
  )
}
