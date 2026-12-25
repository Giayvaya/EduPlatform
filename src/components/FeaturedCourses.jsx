import { LEARNING_CATEGORIES } from '../data/homepageData'
import { L, fill, useLang } from '../lib/lang'
import { ArrowRightIcon, StarIcon } from './Icons'
import './FeaturedCourses.css'

const TEXT = {
  eyebrow: L('အကြံပြု သင်ခန်းစာများ', 'Featured Curriculum', '추천 과정'),
  title: L('အကြံပြု သင်တန်းများ', 'Featured Courses', '추천 강좌'),
  subtitle: L(
    'သေသေချာချာ နားလည်ပြီး လက်တွေ့ အသုံးချတတ်အောင် အတွေ့အကြုံရှိတဲ့ ဆရာတွေက ဦးဆောင်သင်ကြားပေးပါတယ်။',
    'Carefully structured courses led by experienced faculty, designed for deep comprehension and practical mastery.',
    '경험 많은 강사가 이끌며, 깊이 이해하고 실제로 쓸 수 있도록 짠 강좌입니다.',
  ),
  reset: L('အားလုံး ပြန်ပြရန်', 'Reset Filters', '필터 초기화'),
  subjects: L('ဘာသာရပ်အားလုံး ကြည့်ရန်', 'Explore All Subjects', '전체 분야 보기'),
  found: L('သင်တန်း {count} ခု တွေ့ပါတယ်', 'Courses found: {count}', '강좌 {count}개를 찾았습니다'),
  enrolled: L('ကျောင်းသား {count} ဦး', '{count} enrolled', '{count}명 수강'),
  view: L('အသေးစိတ်', 'View Syllabus', '강의 계획 보기'),
  none: L('ရှာတာနဲ့ ကိုက်ညီတဲ့ သင်တန်း မတွေ့ပါ', 'No matching courses found', '맞는 강좌가 없습니다'),
  noneBody: L(
    'အခြားစကားလုံးနဲ့ ရှာကြည့်ပါ။ ဒါမှမဟုတ် သင်တန်းအားလုံးကို ပြန်ကြည့်ပါ။',
    'Try a different keyword or reset your filters to view all featured courses.',
    '다른 낱말로 찾아보거나 필터를 초기화해 전체 추천 강좌를 보세요.',
  ),
  all: L('သင်တန်းအားလုံး ပြရန်', 'Show All Featured Courses', '추천 강좌 모두 보기'),
}

const categoryName = (id) => LEARNING_CATEGORIES.find((item) => item.id === id).name

export default function FeaturedCourses({
  courses,
  selectedCategory,
  searchQuery,
  onClearFilters,
}) {
  const { t, n } = useLang()
  const query = searchQuery.trim()
  const hasActiveFilter = Boolean(selectedCategory || query)
  const status = [
    fill(t(TEXT.found), { count: n(courses.length) }),
    selectedCategory && t(categoryName(selectedCategory)),
    query && `“${query}”`,
  ]

  return (
    <section id="courses" className="courses">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">{t(TEXT.eyebrow)}</span>
            <h2 className="section-title">{t(TEXT.title)}</h2>
            <p className="section-subtitle">{t(TEXT.subtitle)}</p>
          </div>

          {hasActiveFilter ? (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClearFilters}
            >
              {t(TEXT.reset)}
            </button>
          ) : (
            <a href="#categories" className="btn btn-secondary">
              {t(TEXT.subjects)}
              <ArrowRightIcon size={16} />
            </a>
          )}
        </div>

        {hasActiveFilter && (
          <div className="courses__filter-bar" role="status">
            <span>{status.filter(Boolean).join(' • ')}</span>
          </div>
        )}

        {courses.length > 0 ? (
          <div className="courses__grid">
            {courses.map((course) => (
              <article key={course.id} className="course-card">
                <div className="course-card__top">
                  <span className="course-card__category">
                    {t(categoryName(course.category))}
                  </span>
                  <span className="course-card__code">{course.code}</span>
                </div>

                <h3 className="course-card__title">{t(course.title)}</h3>
                <p className="course-card__summary">{t(course.summary)}</p>

                <div className="course-card__instructor">
                  <span className="course-card__instructor-name">
                    {course.instructor}
                  </span>
                  <span className="course-card__institution">
                    {t(course.institution)}
                  </span>
                </div>

                <div className="course-card__meta">
                  <span>{t(course.level)}</span>
                  <span className="course-card__dot" aria-hidden="true">
                    &bull;
                  </span>
                  <span>{t(course.duration)}</span>
                  <span className="course-card__rating">
                    <StarIcon size={14} />
                    {n(course.rating)}
                  </span>
                </div>

                <div className="course-card__footer">
                  <span className="course-card__students">
                    {fill(t(TEXT.enrolled), { count: n(course.students) })}
                  </span>
                  <a href="#why-choose" className="course-card__cta">
                    {t(TEXT.view)}
                    <ArrowRightIcon size={15} />
                  </a>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="courses__empty">
            <h3>{t(TEXT.none)}</h3>
            <p>{t(TEXT.noneBody)}</p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={onClearFilters}
            >
              {t(TEXT.all)}
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
