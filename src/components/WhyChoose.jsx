import { WHY_CHOOSE_FEATURES } from '../data/homepageData'
import { ACCOUNTS } from '../lib/account'
import { L, useLang } from '../lib/lang'
import { ArrowRightIcon, IconByName } from './Icons'
import './WhyChoose.css'

const TEXT = {
  eyebrow: L('ဘာကြောင့် MiriStudy လဲ', 'Why choose MiriStudy', 'MiriStudy를 선택하는 이유'),
  title: L(
    'နားလည်လွယ်ပြီး ကိုယ့်တိုးတက်မှုကို ကိုယ်တိုင် မြင်ရပါတယ်',
    'Clear lessons, and progress you can see',
    '이해하기 쉬운 강의, 눈에 보이는 성장',
  ),
  subtitle: L(
    'ကိုရီးယားစာ၊ IELTS၊ GED နဲ့ IGCSE ကို ကိုယ်ရွေးထားတဲ့ ဆရာနဲ့ အဆင့်လိုက် လေ့လာနိုင်ပါတယ်။',
    'Learn Korean, IELTS, GED or IGCSE step by step with a teacher you choose.',
    '직접 고른 선생님과 한국어, IELTS, GED, IGCSE를 단계별로 공부하세요.',
  ),
  ready: L(
    'MiriStudy မှာ စလေ့လာဖို့ အဆင်သင့်ဖြစ်ပြီလား။',
    'Ready to start learning with MiriStudy?',
    'MiriStudy에서 공부를 시작해 볼까요?',
  ),
  readyBody: L(
    'သင်တန်းတွေကို ကြည့်ပြီး ကိုယ်နဲ့ကိုက်တဲ့ ဆရာကို ရွေးပါ။ ကိုယ့်အဆင့်ကိုတော့ အကောင့်မလိုဘဲ စစ်ကြည့်နိုင်ပါတယ်။',
    'Browse the courses and choose your teacher. You don’t need an account to take the level test.',
    '강좌를 둘러보고 나에게 맞는 선생님을 찾아보세요. 레벨 테스트는 가입하지 않아도 할 수 있습니다.',
  ),
  start: L('စလေ့လာမယ်', 'Start learning', '학습 시작하기'),
  level: L('အဆင့်စစ်ဆေးမှု', 'Level test', '레벨 테스트'),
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

        {/* Ways to begin */}
        <div className="why-choose__banner">
          <div className="why-choose__banner-text">
            <h3 className="why-choose__banner-title">{t(TEXT.ready)}</h3>
            <p className="why-choose__banner-desc">{t(TEXT.readyBody)}</p>
          </div>
          <div className="why-choose__banner-actions">
            <a href={ACCOUNTS ? '#/register' : '#/courses'} className="btn btn-primary">
              {t(TEXT.start)}
              <ArrowRightIcon size={16} />
            </a>
            <a href="#/level-test" className="btn btn-secondary">
              {t(TEXT.level)}
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
