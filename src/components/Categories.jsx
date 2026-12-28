import { categoryName, categoryOf } from '../data/catalogue'
import { LEARNING_CATEGORIES } from '../data/homepageData'
import { L, fill, useLang } from '../lib/lang'
import { ArrowRightIcon, IconByName } from './Icons'
import './Categories.css'

const TEXT = {
  eyebrow: L('ဘာသာရပ်များ', 'Subjects', '과목'),
  title: L('ဘာသာရပ်အလိုက် ရှာကြည့်ပါ', 'Find a course by subject', '과목별로 강좌 찾기'),
  subtitle: L(
    'ဘာသာရပ်တစ်ခုကို နှိပ်လိုက်ရင် အဲဒီဘာသာရပ်ရဲ့ သင်တန်းတွေကို ပြပေးပါမယ်။',
    'Choose a subject to see its courses.',
    '과목을 선택하면 해당 강좌를 볼 수 있습니다.',
  ),
  count: L('သင်တန်း {count} ခု', '{count} {count|course|courses}', '강좌 {count}개'),
  see: L('သင်တန်းတွေ ကြည့်ရန်', 'View courses', '강좌 보기'),
}

export default function Categories({ list: { ready, courses } }) {
  const { t, n } = useLang()

  return (
    <section id="categories" className="categories">
      <div className="container">
        <div className="section-header section-header--centered">
          <span className="section-eyebrow">{t(TEXT.eyebrow)}</span>
          <h2 className="section-title">{t(TEXT.title)}</h2>
          <p className="section-subtitle">{t(TEXT.subtitle)}</p>
        </div>

        <div className="categories__grid">
          {LEARNING_CATEGORIES.map(({ exam, description, icon }) => (
            <a key={exam} className="category-card" href={`#/courses?exam=${exam}`}>
              <div className="category-card__icon">
                <IconByName name={icon} size={22} />
              </div>

              <div className="category-card__body">
                <div className="category-card__heading">
                  <h3 className="category-card__title">{t(categoryName(exam))}</h3>
                  {ready && (
                    <span className="category-card__count">
                      {fill(t(TEXT.count), { count: n(courses.filter((course) => categoryOf(course.exam) === categoryOf(exam)).length) })}
                    </span>
                  )}
                </div>
                <p className="category-card__description">{t(description)}</p>
              </div>

              <span className="category-card__action">
                {t(TEXT.see)}
                <ArrowRightIcon size={15} />
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
