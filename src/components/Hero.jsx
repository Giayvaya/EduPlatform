import { HERO_METRICS, POPULAR_SEARCHES } from '../data/homepageData'
import { L, useLang } from '../lib/lang'
import { ArrowRightIcon, SearchIcon } from './Icons'
import './Hero.css'

const TEXT = {
  eyebrow: L('အွန်လိုင်း ပညာရေး', 'Academic Online Learning', '온라인 학습'),
  title: L(
    'သင်ယူချင်သူတွေနဲ့ သင်ပေးချင်သူတွေ တွေ့ဆုံရာ',
    'Advancing knowledge for curious students and dedicated teachers.',
    '배우고 싶은 학생과 열정 있는 선생님이 만나는 곳',
  ),
  subtitle: L(
    'ကွန်ပျူတာသိပ္ပံ၊ သင်္ချာ၊ ဝိဇ္ဇာဘာသာရပ်တွေနဲ့ အခြားသင်တန်းများစွာကို ကျွမ်းကျင်တဲ့ ဆရာတွေနဲ့အတူ အဆင့်လိုက် လေ့လာလိုက်ပါ။ ဘယ်အဆင့်က စစ တိုးတက်လာမှာပါ။',
    'Explore structured, faculty-led courses across computer science, mathematics, humanities, and more—designed for meaningful academic progress at every stage.',
    '컴퓨터 과학, 수학, 인문학 등 전문 강사가 이끄는 강좌를 단계별로 만나 보세요. 어느 수준에서 시작해도 실력이 쌓이도록 만들었습니다.',
  ),
  form: L('သင်တန်း ရှာရန်', 'Search courses', '강좌 검색'),
  placeholder: L('သင်တန်း၊ ဘာသာရပ် ဒါမှမဟုတ် ဆရာနာမည် ရှာပါ', 'Search courses, subjects, or instructors...', '강좌, 과목, 강사 이름으로 검색'),
  search: L('ရှာမယ်', 'Search Courses', '강좌 검색'),
  popular: L('လူကြိုက်များ -', 'Popular:', '인기 검색어:'),
  panel: L('EduPlatform အကြောင်း အကျဉ်း', 'EduPlatform highlights', 'EduPlatform 한눈에 보기'),
  tag: L('နွေဦးနှင့် ဆောင်းဦး စာရင်းသွင်းချိန်', 'Spring & Fall Enrollment', '봄·가을 학기 모집'),
  panelTitle: L(
    'စာကို အာရုံစိုက်ပြီး လေ့လာနိုင်တဲ့ နေရာ',
    'A focused learning environment built on academic standards',
    '공부에 집중할 수 있는 탄탄한 학습 환경',
  ),
  panelBody: L(
    'အတန်းဖော်တွေနဲ့အတူ တက်ရောက်နိုင်သလို သင်ခန်းစာအစီအစဉ်နဲ့ စစ်ဆေးမှုတွေ ပါဝင်တဲ့ ကိုယ်ပိုင်သင်တန်းကိုလည်း ဖွင့်နိုင်ပါတယ်။',
    'Join structured cohorts or publish your own university-grade course with integrated syllabus and assessment tools.',
    '정해진 일정에 함께 공부하거나, 강의 계획과 평가 도구를 갖춘 나만의 강좌를 열 수 있습니다.',
  ),
  browse: L('အကြံပြုထားတဲ့ သင်တန်းတွေ ကြည့်ရန်', 'Browse featured syllabus catalog', '추천 강좌 둘러보기'),
}

export default function Hero({ searchQuery, onSearchChange, onSearchSubmit }) {
  const { t, n } = useLang()

  const handleSubmit = (event) => {
    event.preventDefault()
    onSearchSubmit()
  }

  const handleQuickTopic = (topic) => {
    onSearchChange(topic)
    onSearchSubmit()
  }

  return (
    <section id="top" className="hero">
      <div className="container hero__grid">
        {/* Left column: Headline, copy, and search bar */}
        <div className="hero__content">
          <span className="section-eyebrow">{t(TEXT.eyebrow)}</span>
          <h1 className="hero__title">{t(TEXT.title)}</h1>
          <p className="hero__subtitle">{t(TEXT.subtitle)}</p>

          <form
            className="hero__search"
            onSubmit={handleSubmit}
            role="search"
            aria-label={t(TEXT.form)}
          >
            <div className="hero__search-input-wrap">
              <span className="hero__search-icon">
                <SearchIcon size={18} />
              </span>
              <input
                type="search"
                className="hero__search-input"
                placeholder={t(TEXT.placeholder)}
                value={searchQuery}
                onChange={(event) => onSearchChange(event.target.value)}
                aria-label={t(TEXT.placeholder)}
              />
            </div>
            <button type="submit" className="btn btn-primary hero__search-btn">
              {t(TEXT.search)}
            </button>
          </form>

          <div className="hero__topics">
            <span className="hero__topics-label">{t(TEXT.popular)}</span>
            <div className="hero__topic-list">
              {POPULAR_SEARCHES.map((topic) => (
                <button
                  key={topic.en}
                  type="button"
                  className="hero__topic-chip"
                  onClick={() => handleQuickTopic(t(topic))}
                >
                  {t(topic)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right column: Clean academic overview panel */}
        <aside className="hero__panel" aria-label={t(TEXT.panel)}>
          <div className="hero__panel-header">
            <span className="hero__panel-tag">{t(TEXT.tag)}</span>
            <h2 className="hero__panel-title">{t(TEXT.panelTitle)}</h2>
            <p className="hero__panel-desc">{t(TEXT.panelBody)}</p>
          </div>

          <dl className="hero__metrics">
            {HERO_METRICS.map((metric) => (
              <div key={metric.value} className="hero__metric-item">
                <dt className="hero__metric-label">{t(metric.label)}</dt>
                <dd className="hero__metric-value">{n(metric.value)}</dd>
              </div>
            ))}
          </dl>

          <div className="hero__panel-footer">
            <a href="#courses" className="hero__panel-link">
              {t(TEXT.browse)}
              <ArrowRightIcon size={16} />
            </a>
          </div>
        </aside>
      </div>
    </section>
  )
}
