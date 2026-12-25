import { useMemo, useState } from 'react'
import CourseCard from '../components/CourseCard'
import CourseFilters from '../components/CourseFilters'
import CoursePreviewModal from '../components/CoursePreviewModal'
import Fill from '../components/Fill'
import { InfoIcon } from '../components/Icons'
import { DEMO_COURSES, DIFFICULTY_NAMES } from '../data/coursesData'
import { CATEGORY_NAMES } from '../data/dashboardData'
import { L, matches, useLang } from '../lib/lang'
import './CoursesPage.css'

const TEXT = {
  eyebrow: L('သင်တန်းစာရင်း', 'Course Catalog', '강좌 목록'),
  title: L('သင်တန်းများကို လေ့လာကြည့်ပါ', 'Explore Our Courses', '강좌 둘러보기'),
  intro: L(
    'ကိုရီးယားဘာသာ၊ IELTS နဲ့ GED/IGCSE စာမေးပွဲ ပြင်ဆင်ရေး သင်တန်းတွေပါ။ ဘာသာရပ်၊ အဆင့် ဒါမှမဟုတ် သင်တန်းအမည်နဲ့ ရှာနိုင်ပါတယ်။',
    'Browse structured academic preparation courses across Korean, IELTS, and GED/IGCSE. Filter by subject, difficulty level, or search directly by title.',
    '한국어, IELTS, GED/IGCSE 대비 강좌입니다. 분야와 난이도로 고르거나 강좌 이름으로 바로 검색하세요.',
  ),
  total: L('သင်တန်း စုစုပေါင်း', 'Total courses', '전체 강좌 수'),
  available: L('နမူနာ သင်တန်း', 'Demo Courses Available', '예시 강좌'),
  notice: L('နမူနာစာရင်း -', 'Demo Catalog:', '예시 목록:'),
  noticeBody: L(
    'အောက်မှာ ပြထားတဲ့ သင်တန်း၊ ဆရာနာမည်နဲ့ သင်ခန်းစာအစီအစဉ် အားလုံးဟာ နမူနာတွေပါ။ ဗီဒီယို၊ PDF၊ ဉာဏ်စမ်းနဲ့ သင်တန်းစာရင်းသွင်းခြင်းကို နောက်ပိုင်းမှာ ထည့်ပေးပါမယ်။',
    'All courses, instructor names, and syllabi shown below are sample demo placeholders prepared for future database integration. Live video lectures, downloadable PDFs, quizzes, and enrollment will be added in upcoming updates.',
    '아래 강좌, 강사 이름, 강의 계획은 모두 예시입니다. 영상 강의, PDF, 퀴즈, 수강 신청은 이후 업데이트에서 추가합니다.',
  ),
  showing: L('နမူနာသင်တန်း {total} ခုထဲက {shown} ခုကို ပြထားပါတယ်', 'Showing {shown} of {total} demo courses', '예시 강좌 {total}개 중 {shown}개'),
  none: L('ရွေးထားတာနဲ့ ကိုက်ညီတဲ့ သင်တန်း မရှိပါ', 'No courses match your filters', '조건에 맞는 강좌가 없습니다'),
  noneBody: L(
    'ရှာတဲ့စကားလုံးကို ပြောင်းကြည့်ပါ။ ဒါမှမဟုတ် ရွေးထားတဲ့ ဘာသာရပ်နဲ့ အဆင့်ကို ဖျက်ပြီး အားလုံးကို ပြန်ကြည့်ပါ။',
    'Try adjusting your search term or clearing the active category and difficulty filters to view all demo courses.',
    '검색어를 바꾸거나 분야와 난이도 필터를 지우고 전체 예시 강좌를 보세요.',
  ),
  clear: L('ရွေးထားတာ အားလုံးဖျက်ရန်', 'Clear All Filters', '필터 모두 지우기'),
}

export default function CoursesPage({ onOpenClassroom }) {
  const { t, n } = useLang()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedDifficulty, setSelectedDifficulty] = useState('')
  const [previewCourse, setPreviewCourse] = useState(null)

  const totalCourses = DEMO_COURSES.length

  const hasActiveFilters = Boolean(
    searchQuery.trim() || selectedCategory || selectedDifficulty,
  )

  const filteredCourses = useMemo(() => {
    return DEMO_COURSES.filter((course) => {
      const matchesTitle = matches(searchQuery, course.title)

      const matchesCategory =
        !selectedCategory || course.category === selectedCategory

      const matchesDifficulty =
        !selectedDifficulty || course.difficulty === selectedDifficulty

      return matchesTitle && matchesCategory && matchesDifficulty
    })
  }, [searchQuery, selectedCategory, selectedDifficulty])

  const handleClearFilters = () => {
    setSearchQuery('')
    setSelectedCategory('')
    setSelectedDifficulty('')
  }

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

          <div className="courses-page__count-card" role="group" aria-label={t(TEXT.total)}>
            <span className="courses-page__count-number">{n(totalCourses)}</span>
            <span className="courses-page__count-label">{t(TEXT.available)}</span>
          </div>
        </div>
      </section>

      {/* Catalog Workspace */}
      <section className="courses-page__catalog">
        <div className="container">
          {/* Clear Demo Content Notice */}
          <div className="courses-page__demo-banner" role="note">
            <InfoIcon size={18} />
            <p>
              <strong>{t(TEXT.notice)}</strong> {t(TEXT.noticeBody)}
            </p>
          </div>

          <CourseFilters
            searchQuery={searchQuery}
            selectedCategory={selectedCategory}
            selectedDifficulty={selectedDifficulty}
            onSearchChange={setSearchQuery}
            onCategoryChange={setSelectedCategory}
            onDifficultyChange={setSelectedDifficulty}
            onClearFilters={handleClearFilters}
            hasActiveFilters={hasActiveFilters}
          />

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
                <CourseCard
                  key={course.id}
                  course={course}
                  onViewCourse={setPreviewCourse}
                />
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
        </div>
      </section>

      <CoursePreviewModal
        course={previewCourse}
        onClose={() => setPreviewCourse(null)}
        onOpenClassroom={onOpenClassroom}
      />
    </div>
  )
}
