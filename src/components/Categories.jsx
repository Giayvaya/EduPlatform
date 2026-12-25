import { LEARNING_CATEGORIES } from '../data/homepageData'
import { L, fill, useLang } from '../lib/lang'
import { ArrowRightIcon, IconByName } from './Icons'
import './Categories.css'

const TEXT = {
  eyebrow: L('ဘာသာရပ်များ', 'Academic Disciplines', '학문 분야'),
  title: L('လူကြိုက်များတဲ့ ဘာသာရပ်များ', 'Popular Learning Categories', '인기 학습 분야'),
  subtitle: L(
    'စိတ်ဝင်စားတဲ့ ဘာသာရပ်ကို နှိပ်လိုက်ရင် အပေါ်က အကြံပြုသင်တန်းတွေထဲက ဆိုင်ရာသင်တန်းကိုပဲ ပြပေးပါမယ်။',
    'Browse curated academic fields. Select any discipline below to filter the featured course catalog.',
    '관심 있는 분야를 누르면 위의 추천 강좌에서 그 분야만 골라 보여 드립니다.',
  ),
  count: L('သင်တန်း {count} ခု', '{count} courses', '강좌 {count}개'),
  viewing: L('ရွေးထားပါတယ်', 'Viewing courses', '보는 중'),
  filter: L('သင်တန်း ကြည့်ရန်', 'Filter courses', '강좌 골라 보기'),
}

export default function Categories({ selectedCategory, onSelectCategory }) {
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
          {LEARNING_CATEGORIES.map((category) => {
            const isSelected = selectedCategory === category.id

            return (
              <button
                key={category.id}
                type="button"
                className={`category-card ${
                  isSelected ? 'category-card--active' : ''
                }`}
                onClick={() => onSelectCategory(category.id)}
                aria-pressed={isSelected}
              >
                <div className="category-card__icon">
                  <IconByName name={category.icon} size={22} />
                </div>

                <div className="category-card__body">
                  <div className="category-card__heading">
                    <h3 className="category-card__title">{t(category.name)}</h3>
                    <span className="category-card__count">
                      {fill(t(TEXT.count), { count: n(category.courses) })}
                    </span>
                  </div>
                  <p className="category-card__description">
                    {t(category.description)}
                  </p>
                </div>

                <span className="category-card__action">
                  {t(isSelected ? TEXT.viewing : TEXT.filter)}
                  <ArrowRightIcon size={15} />
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
