import { useEffect, useMemo, useState } from 'react'
import CourseCard from '../components/CourseCard'
import CourseFilters from '../components/CourseFilters'
import Fill from '../components/Fill'
import { InfoIcon } from '../components/Icons'
import TeacherRow from '../components/TeacherRow'
import { SHARED, categoryOf } from '../data/catalogue'
import { DIFFICULTY_LEVELS, DIFFICULTY_NAMES } from '../data/coursesData'
import { CATEGORY_NAMES } from '../data/dashboardData'
import { EXAMS, findExam } from '../data/courses'
import { useCourseList } from '../lib/courseList'
import { errorText } from '../lib/errors'
import { L, matches, useLang } from '../lib/lang'
import './CoursesPage.css'
import './catalogue.css'

const TEXT = {
  eyebrow: L('သင်တန်းစာရင်း', 'Course Catalog', '강좌 목록'),
  title: L('သင်တန်းများကို လေ့လာကြည့်ပါ', 'Explore Our Courses', '강좌 둘러보기'),
  intro: L(
    'ကိုရီးယားဘာသာ၊ IELTS နဲ့ GED/IGCSE စာမေးပွဲ ပြင်ဆင်ရေး သင်တန်းတွေပါ။ ဘာသာရပ်၊ အဆင့် ဒါမှမဟုတ် သင်တန်းအမည်နဲ့ ရှာနိုင်ပါတယ်။',
    'Browse structured academic preparation courses across Korean, IELTS, and GED/IGCSE. Filter by subject, difficulty level, or search directly by title.',
    '한국어, IELTS, GED/IGCSE 대비 강좌입니다. 분야와 난이도로 고르거나 강좌 이름으로 바로 검색하세요.',
  ),
  total: L('သင်တန်း စုစုပေါင်း', 'Total courses', '전체 강좌 수'),
  available: L('သင်တန်း', 'Courses', '개 강좌'),
  notice: L('နမူနာတွေ ပါပါတယ် -', 'Samples:', '예시 안내:'),
  soonBody: L(
    '“ပြင်ဆင်နေပါတယ်” လို့ ရေးထားတဲ့ သင်တန်းတွေကိုတော့ ဝယ်လို့ မရသေးပါဘူး။',
    'Courses marked “Coming soon” are not on sale yet.',
    '‘준비 중’이라고 적힌 강좌는 아직 구매할 수 없습니다.',
  ),
  noticeBody: L(
    '“နမူနာ” လို့ ရေးထားတဲ့ ဆရာနဲ့ သင်တန်းတွေဟာ ဝဘ်ဆိုက်ပုံစံကို ပြဖို့ပါ။ တကယ့်ဆရာ မဟုတ်ပါဘူး။',
    'Teachers and courses marked “Sample” only show how the site works. They are not real people.',
    '‘예시’라고 적힌 선생님과 강좌는 사이트 모양을 보여 주기 위한 것이며 실제 인물이 아닙니다.',
  ),
  showing: L('သင်တန်း {total} ခုထဲက {shown} ခုကို ပြထားပါတယ်', 'Showing {shown} of {total} courses', '강좌 {total}개 중 {shown}개'),
  none: L('ရွေးထားတာနဲ့ ကိုက်ညီတဲ့ သင်တန်း မရှိပါ', 'No courses match your filters', '조건에 맞는 강좌가 없습니다'),
  noneBody: L(
    'ရှာတဲ့စကားလုံးကို ပြောင်းကြည့်ပါ။ ဒါမှမဟုတ် ရွေးထားတဲ့ ဘာသာရပ်နဲ့ အဆင့်ကို ဖျက်ပြီး အားလုံးကို ပြန်ကြည့်ပါ။',
    'Try adjusting your search term or clearing the active category and difficulty filters to view all courses.',
    '검색어를 바꾸거나 분야와 난이도 필터를 지우고 전체 강좌를 보세요.',
  ),
  clear: L('ရွေးထားတာ အားလုံးဖျက်ရန်', 'Clear All Filters', '필터 모두 지우기'),
}

const LIST = /^#\/courses\/?(?=\?|$)/

/** The address holds the filters: ?q=TOPIK&exam=ielts&level=beginner. So a link can choose them, and going back keeps them. */
function readFilters() {
  const query = new URLSearchParams(window.location.hash.split('?')[1])
  return {
    text: query.get('q') ?? '',
    category: categoryOf(query.get('exam')) ?? '',
    level: DIFFICULTY_LEVELS.find((level) => level.toLowerCase() === query.get('level')) ?? '',
  }
}

function writeFilters({ text, category, level }) {
  const query = new URLSearchParams()
  if (text.trim()) query.set('q', text.trim())
  if (category) query.set('exam', EXAMS.find((exam) => categoryOf(exam.id) === category).id)
  if (level) query.set('level', level.toLowerCase())
  const words = query.toString()
  try {
    window.history.replaceState(null, '', words ? `#/courses?${words}` : '#/courses')
  } catch {
    // Some browsers refuse many changes in a short time. The filters still work.
  }
}

export default function CoursesPage() {
  const { t, n } = useLang()
  const [filters, setFilters] = useState(readFilters)
  const { text: searchQuery, category: selectedCategory, level: selectedDifficulty } = filters
  const { ready, courses, teachers, error } = useCourseList()
  const change = (values) => {
    const next = { ...filters, ...values }
    setFilters(next)
    writeFilters(next)
  }

  // A link to the list with other filters, or without any, while the list is open.
  useEffect(() => {
    const onHash = () => LIST.test(window.location.hash) && setFilters(readFilters())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const totalCourses = courses.length

  const hasActiveFilters = Boolean(
    searchQuery.trim() || selectedCategory || selectedDifficulty,
  )

  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      const matchesTitle = matches(searchQuery, course.title, course.intro, course.teacher?.name ?? '', findExam(course.exam).name)

      const matchesCategory =
        !selectedCategory || categoryOf(course.exam) === selectedCategory

      const matchesDifficulty =
        !selectedDifficulty || course.level === selectedDifficulty

      return matchesTitle && matchesCategory && matchesDifficulty
    })
  }, [courses, searchQuery, selectedCategory, selectedDifficulty])

  // A teacher stays in the row while one of their courses is on the page, or while only the subject is chosen.
  const shownTeachers = teachers.filter(
    (teacher) =>
      filteredCourses.some((course) => course.teacher?.slug === teacher.slug) ||
      (!selectedDifficulty && matches(searchQuery, teacher.name) && (!selectedCategory || categoryOf(teacher.exam) === selectedCategory)),
  )

  const handleClearFilters = () => change({ text: '', category: '', level: '' })

  return (
    <div className="courses-page">
      {/* Page Header */}
      <section className="courses-page__hero">
        <div className="container courses-page__hero-inner">
          <div className="courses-page__hero-text">
            <span className="section-eyebrow">{t(TEXT.eyebrow)}</span>
            <h1 className="courses-page__title">{t(TEXT.title)}</h1>
            <p className="courses-page__intro">{t(TEXT.intro)}</p>
          </div>

          {ready && (
            <div className="courses-page__count-card" role="group" aria-label={t(TEXT.total)}>
              <span className="courses-page__count-number">{n(totalCourses)}</span>
              <span className="courses-page__count-label">{t(TEXT.available)}</span>
            </div>
          )}
        </div>
      </section>

      {/* Catalog Workspace */}
      <section className="courses-page__catalog">
        <div className="container">
          {courses.some((course) => course.sample) && (
            <div className="courses-page__demo-banner" role="note">
              <InfoIcon size={18} />
              <p>
                <strong>{t(TEXT.notice)}</strong> {t(TEXT.noticeBody)}
                {courses.some((course) => course.planned) && ` ${t(TEXT.soonBody)}`}
              </p>
            </div>
          )}

          <CourseFilters
            searchQuery={searchQuery}
            selectedCategory={selectedCategory}
            selectedDifficulty={selectedDifficulty}
            onSearchChange={(text) => change({ text })}
            onCategoryChange={(category) => change({ category })}
            onDifficultyChange={(level) => change({ level })}
            onClearFilters={handleClearFilters}
            hasActiveFilters={hasActiveFilters}
          />

          {(!ready || error) && (
            <p className="courses-page__empty" role="status">
              {t(error ? errorText(error) : SHARED.loading)}
            </p>
          )}
          <TeacherRow teachers={shownTeachers} />
          {totalCourses > 0 && (
            <>
              <h2 className="courses-page__heading">{t(SHARED.courses)}</h2>
              <div className="courses-page__results-bar" role="status">
                <p className="courses-page__results-text">
                  <Fill
                    text={t(TEXT.showing)}
                    values={{
                      shown: <strong>{n(filteredCourses.length)}</strong>,
                      total: <strong>{n(totalCourses)}</strong>,
                    }}
                  />
                  {selectedCategory && ` • ${t(CATEGORY_NAMES[selectedCategory] ?? selectedCategory)}`}
                  {selectedDifficulty && ` • ${t(DIFFICULTY_NAMES[selectedDifficulty])}`}
                  {searchQuery.trim() && ` • “${searchQuery.trim()}”`}
                </p>
              </div>

              {filteredCourses.length > 0 ? (
                <div className="courses-page__grid">
                  {filteredCourses.map((course) => (
                    <CourseCard key={course.slug} course={course} />
                  ))}
                </div>
              ) : (
                <div className="courses-page__empty">
                  <h2>{t(TEXT.none)}</h2>
                  <p>{t(TEXT.noneBody)}</p>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleClearFilters}
                  >
                    {t(TEXT.clear)}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  )
}
