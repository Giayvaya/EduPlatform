import { findExam } from '../data/courses'
import { TEACHER_SLOTS } from '../data/info'
import { L, useLang } from '../lib/lang'
import ExamArt from './ExamArt'

const TEXT = {
  pending: L('ဆရာ ရွေးချယ်ဆဲ', 'Teacher to be announced', '선생님 섭외 중'),
  shows: L('အတည်ပြုပြီးမှ ဖော်ပြမယ့်အချက်', 'Shown once verified', '확인 후 공개할 정보'),
}

const STEPS = [
  L('အရည်အချင်း စစ်ဆေးခြင်း', 'Qualifications checked', '자격 확인'),
  L('ဆရာရဲ့ သဘောတူညီချက်', 'Teacher agrees', '본인 동의'),
  L('ကြေညာချက်', 'Announced here', '이곳에 공개'),
]

export default function TeacherList() {
  const { t, n } = useLang()
  return (
    <div className="teacher-grid">
      {TEACHER_SLOTS.map((slot) => (
        <article key={slot.exam} className={`teacher tone-${slot.exam}`}>
          <div className="teacher__cover">
            <div>
              <h3>{t(findExam(slot.exam).name)}</h3>
              <p>{t(TEXT.pending)}</p>
            </div>
            <ExamArt exam={slot.exam} letter={slot.mark} />
          </div>
          <div className="teacher__text">
            <p className="teacher__label">{t(TEXT.shows)}</p>
            <p>{t(slot.needs)}</p>
            <ol className="teacher__steps">
              {STEPS.map((step, index) => (
                <li key={step.en}>
                  <b aria-hidden="true">{n(index + 1)}</b>
                  {t(step)}
                </li>
              ))}
            </ol>
          </div>
        </article>
      ))}
    </div>
  )
}
