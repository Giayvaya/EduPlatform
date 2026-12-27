import { WHY_CHOOSE_FEATURES } from '../data/homepageData'
import { ACCOUNTS } from '../lib/account'
import { L, useLang } from '../lib/lang'
import { ArrowRightIcon, IconByName } from './Icons'
import './WhyChoose.css'

const TEXT = {
  eyebrow: L('ဘာကြောင့် MiriStudy လဲ', 'Why Choose MiriStudy', 'MiriStudy를 고르는 이유'),
  title: L(
    'နားလည်လွယ်ပြီး တိုးတက်မှုကို ကိုယ်တိုင် မြင်နိုင်အောင်',
    'Designed for clarity, depth, and measurable academic growth',
    '알기 쉽고 깊이 있게, 성장이 눈에 보이도록',
  ),
  subtitle: L(
    'ဘာသာရပ်အသစ် စလေ့လာတာဖြစ်ဖြစ်၊ ကျောင်းသားတွေကို စာသင်ပေးတာဖြစ်ဖြစ် MiriStudy မှာ အေးအေးဆေးဆေး လုပ်နိုင်ပါတယ်။',
    'Whether you are mastering a new discipline or teaching a cohort of students, MiriStudy provides a calm, dependable learning workspace.',
    '새로운 분야를 배우든 학생들을 가르치든, MiriStudy에서 차분하고 안정적으로 공부할 수 있습니다.',
  ),
  ready: L(
    'MiriStudy မှာ စလေ့လာဖို့ ဒါမှမဟုတ် စာသင်ပေးဖို့ အဆင်သင့်ဖြစ်ပြီလား။',
    'Ready to begin learning or teaching on MiriStudy?',
    'MiriStudy에서 배우거나 가르칠 준비가 되셨나요?',
  ),
  readyBody: L(
    'သင်တန်းတက်ဖို့ ကျောင်းသားအကောင့်ကို အခမဲ့ ဖွင့်နိုင်ပါတယ်။ ဆရာအဖြစ် လျှောက်ထားပြီး ကိုယ့်သင်တန်းကိုလည်း တင်နိုင်ပါတယ်။',
    'Create a free student account to enroll in courses, or apply as an educator to publish your curriculum.',
    '무료 학생 계정으로 강좌를 신청하거나, 강사로 지원해 나만의 강좌를 열어 보세요.',
  ),
  start: L('စလေ့လာမယ်', 'Start Learning', '공부 시작하기'),
  teach: L('ဆရာအဖြစ် လျှောက်မယ်', 'Become an Instructor', '강사로 지원하기'),
}

export default function WhyChoose() {
  const { t } = useLang()

  return (
    <section id="why-choose" className="why-choose">
      <div className="container">
        <div className="section-header section-header--centered">
          <span className="section-eyebrow">{t(TEXT.eyebrow)}</span>
          <h2 className="section-title">{t(TEXT.title)}</h2>
          <p className="section-subtitle">{t(TEXT.subtitle)}</p>
        </div>

        <div className="why-choose__grid">
          {WHY_CHOOSE_FEATURES.map((feature) => (
            <div key={feature.id} className="why-card">
              <div className="why-card__icon">
                <IconByName name={feature.icon} size={22} />
              </div>
              <h3 className="why-card__title">{t(feature.title)}</h3>
              <p className="why-card__description">{t(feature.description)}</p>
            </div>
          ))}
        </div>

        {/* Academic Callout Banner for Students & Teachers */}
        <div className="why-choose__banner">
          <div className="why-choose__banner-text">
            <h3 className="why-choose__banner-title">{t(TEXT.ready)}</h3>
            <p className="why-choose__banner-desc">{t(TEXT.readyBody)}</p>
          </div>
          <div className="why-choose__banner-actions">
            <a href={ACCOUNTS ? '#/register' : '#courses'} className="btn btn-primary">
              {t(TEXT.start)}
              <ArrowRightIcon size={16} />
            </a>
            <a href={ACCOUNTS ? '#/apply' : '#/teachers'} className="btn btn-secondary">
              {t(TEXT.teach)}
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
