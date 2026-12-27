import { useState } from 'react'
import { EXAMS } from '../data/courses'
import { POPULAR_SEARCHES } from '../data/homepageData'
import { L, LANGUAGES, useLang } from '../lib/lang'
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
    'ကိုရီးယားစာ၊ IELTS၊ GED နဲ့ IGCSE ကို အဆင့်လိုက် လေ့လာနိုင်ပါတယ်။ ကြိုက်တဲ့ဆရာကို ရွေးပြီး သူ့သင်ရိုးအတိုင်း ဗီဒီယို၊ ဉာဏ်စမ်း၊ စာအုပ်တွေနဲ့ လေ့လာလိုက်ပါ။',
    'Study Korean, IELTS, GED and IGCSE step by step. Choose a teacher and follow their curriculum with videos, quizzes and a textbook.',
    '한국어, IELTS, GED, IGCSE를 단계별로 배웁니다. 선생님을 고르고 그 커리큘럼을 따라 영상과 퀴즈, 교재로 공부하세요.',
  ),
  form: L('သင်တန်း ရှာရန်', 'Search courses', '강좌 검색'),
  placeholder: L('သင်တန်း၊ ဘာသာရပ် ဒါမှမဟုတ် ဆရာနာမည် ရှာပါ', 'Search courses, subjects, or instructors...', '강좌, 과목, 강사 이름으로 검색'),
  search: L('ရှာမယ်', 'Search Courses', '강좌 검색'),
  popular: L('လူကြိုက်များ -', 'Popular:', '인기 검색어:'),
  panel: L('MiriStudy အကြောင်း အကျဉ်း', 'MiriStudy highlights', 'MiriStudy 한눈에 보기'),
  tag: L('သင်တန်းတစ်ခုမှာ ပါတာတွေ', 'What a course includes', '강좌 하나에 담긴 것'),
  panelTitle: L(
    'စာကို အာရုံစိုက်ပြီး လေ့လာနိုင်တဲ့ နေရာ',
    'A focused learning environment built on academic standards',
    '공부에 집중할 수 있는 탄탄한 학습 환경',
  ),
  panelBody: L(
    'သင်တန်းကို ဝယ်လိုက်တာနဲ့ ဗီဒီယို၊ ဉာဏ်စမ်းနဲ့ စာအုပ် အားလုံး တစ်ခါတည်း ပွင့်ပါမယ်။ နားမလည်တာရှိရင်လည်း မေးနိုင်ပါတယ်။',
    'Buying a course opens its videos, quizzes and textbook at once. You can also ask about anything you do not understand.',
    '강좌를 구매하면 영상과 퀴즈, 교재가 한 번에 열립니다. 모르는 것은 질문할 수도 있습니다.',
  ),
  browse: L('သင်တန်းအားလုံး ကြည့်ရန်', 'See all courses', '전체 강좌 보기'),
  courses: L('သင်တန်းများ (ပြင်ဆင်ဆဲ အပါအဝင်)', 'Courses, with those coming soon', '강좌 (준비 중 포함)'),
  exams: L('ကိုရီးယားစာ၊ IELTS၊ GED၊ IGCSE', 'Korean, IELTS, GED, IGCSE', '한국어, IELTS, GED, IGCSE'),
  languages: L('မြန်မာ၊ အင်္ဂလိပ်၊ ကိုရီးယား ဘာသာစကား', 'Languages: Burmese, English, Korean', '미얀마어, 영어, 한국어'),
}

/** The course list, opened with these words in its search. */
const searchFor = (words) => (words.trim() ? `#/courses?q=${encodeURIComponent(words.trim())}` : '#/courses')

export default function Hero({ list }) {
  const { t, n } = useLang()
  const [words, setWords] = useState('')
  const metrics = [
    { value: list.ready ? n(list.courses.length) : '…', label: TEXT.courses },
    { value: n(EXAMS.length), label: TEXT.exams },
    { value: n(LANGUAGES.length), label: TEXT.languages },
  ]

  const handleSubmit = (event) => {
    event.preventDefault()
    window.location.hash = searchFor(words)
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
                value={words}
                onChange={(event) => setWords(event.target.value)}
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
                <a key={topic} className="hero__topic-chip" href={searchFor(topic)}>
                  {topic}
                </a>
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
            {metrics.map((metric) => (
              <div key={metric.label.en} className="hero__metric-item">
                <dt className="hero__metric-label">{t(metric.label)}</dt>
                <dd className="hero__metric-value">{metric.value}</dd>
              </div>
            ))}
          </dl>

          <div className="hero__panel-footer">
            <a href="#/courses" className="hero__panel-link">
              {t(TEXT.browse)}
              <ArrowRightIcon size={16} />
            </a>
          </div>
        </aside>
      </div>
    </section>
  )
}
