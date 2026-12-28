import { SHARED, categoryOf } from '../data/catalogue'
import { COURSE_CATEGORIES } from '../data/coursesData'
import { errorText } from '../lib/errors'
import { L, useLang } from '../lib/lang'
import CourseCard from './CourseCard'
import { ArrowRightIcon } from './Icons'
import './FeaturedCourses.css'

const TEXT = {
  eyebrow: L('ဘယ်ကစလေ့လာမလဲ', 'Where to start', '무엇부터 들을까요?'),
  title: L('အကြံပြု သင်တန်းများ', 'Featured courses', '추천 강좌'),
  subtitle: L(
    'ဘာသာရပ်တစ်ခုစီအတွက် စလေ့လာဖို့ ကောင်းတဲ့ သင်တန်းတွေပါ။ ကျန်တာတွေကို သင်တန်းစာရင်းမှာ ကြည့်နိုင်ပါတယ်။',
    'A good first course in each subject. You’ll find the rest in the course catalog.',
    '과목별로 처음 듣기 좋은 강좌입니다. 다른 강좌는 강좌 목록에서 볼 수 있습니다.',
  ),
  all: L('သင်တန်းအားလုံး ကြည့်ရန်', 'View all courses', '전체 강좌 보기'),
}

/** The first course of each subject, from the same list as the course page. */
export default function FeaturedCourses({ list: { ready, courses, error } }) {
  const { t } = useLang()
  const featured = COURSE_CATEGORIES.map((category) => courses.find((course) => categoryOf(course.exam) === category)).filter(Boolean)

  return (
    <section id="courses" className="courses">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">{t(TEXT.eyebrow)}</span>
            <h2 className="section-title">{t(TEXT.title)}</h2>
            <p className="section-subtitle">{t(TEXT.subtitle)}</p>
          </div>
          <a href="#/courses" className="btn btn-secondary">
            {t(TEXT.all)}
            <ArrowRightIcon size={16} />
          </a>
        </div>

        {(!ready || error) && (
          <p className="courses__note" role="status">
            {t(error ? errorText(error) : SHARED.loading)}
          </p>
        )}
        <div className="courses__grid">
          {featured.map((course) => (
            <CourseCard key={course.slug} course={course} />
          ))}
        </div>
      </div>
    </section>
  )
}
