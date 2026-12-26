import LectureCards from '../study/LectureCards'
import { L, useLang } from '../lib/lang'
import { ArrowRightIcon } from './Icons'
import './VideoLessons.css'

const TEXT = {
  eyebrow: L('နမူနာ', 'Sample', '예시'),
  title: L('ဗီဒီယို သင်ခန်းစာများ', 'Video Lessons', '영상 강의'),
  subtitle: L(
    'ဗီဒီယို ကြည့်ပြီးရင် ဉာဏ်စမ်း၊ အနှစ်ချုပ်၊ စာမေးပွဲနဲ့ စာအုပ်ကိုပါ တစ်နေရာတည်းမှာ သုံးနိုင်ပါတယ်။',
    'Watch a lesson, then use its quiz, short report, test and textbook in one place.',
    '영상을 보고 퀴즈, 짧은 요약, 시험, 교재까지 한곳에서 이용하세요.',
  ),
  more: L('ဘယ်လို လုပ်ဆောင်သလဲ', 'How It Works', '어떻게 진행되나요'),
}

export default function VideoLessons() {
  const { t } = useLang()
  return (
    <section className="video-lessons">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">{t(TEXT.eyebrow)}</span>
            <h2 className="section-title">{t(TEXT.title)}</h2>
            <p className="section-subtitle">{t(TEXT.subtitle)}</p>
          </div>
          <a href="#/lectures" className="btn btn-secondary">
            {t(TEXT.more)}
            <ArrowRightIcon size={16} />
          </a>
        </div>
        <div className="study">
          <LectureCards />
        </div>
      </div>
    </section>
  )
}
