import CourseCard from '../components/CourseCard'
import ExamArt from '../components/ExamArt'
import Icon from '../components/Icons'
import RefundTable from '../components/RefundTable'
import Stage from '../components/Stage'
import StudySet from '../components/StudySet'
import SyllableBuilder from '../components/SyllableBuilder'
import TeacherList from '../components/TeacherList'
import { COURSES, EXAMS, LESSON_MB_360P, LESSON_MINUTES, countLessons, findCourse } from '../data/courses'
import { CHECKED_ON, EXAM_GUIDES } from '../data/info'
import { L, useLang } from '../lib/lang'
import './home.css'

const TEXT = {
  exams: L('ဘယ်စာမေးပွဲ ပြင်ဆင်နေပါသလဲ', 'Which exam are you preparing for?', '어떤 시험을 준비하나요?'),
  view: L('သင်တန်း ကြည့်ရန်', 'View courses', '강좌 보기'),
  teachers: L('သင့်ကို သင်ကြားမည့် ဆရာများ', 'The teachers who will guide you', '함께할 선생님'),
  teachersBody: L(
    'ဘာသာရပ်တစ်ခုစီအတွက် ဆရာကို ရွေးချယ်နေပါသည်။ အရည်အချင်းကို စစ်ဆေးပြီးမှ ကြေညာပါမည်။',
    'We are choosing a teacher for each subject. We announce them only after checking their qualifications.',
    '과목마다 선생님을 섭외하고 있습니다. 자격을 확인한 뒤에 소개합니다.',
  ),
  courses: L('ပြင်ဆင်နေသော သင်တန်းများ', 'Courses in preparation', '준비 중인 강좌'),
  all: L('သင်တန်းအားလုံး', 'All courses', '전체 강좌'),
  try: L('စာလုံးတစ်လုံး ကိုယ်တိုင် ဆောက်ကြည့်ပါ', 'Build a Korean syllable yourself', '한글, 직접 만들어 보세요'),
  tryBody: L(
    'ဗျည်းနှင့် သရကို နှိပ်ပါ။ ကိုရီးယားစာလုံး ဘယ်လိုဖြစ်လာသည်ကို ချက်ချင်း မြင်ရမည်။',
    'Tap a consonant and a vowel, and see at once how Korean letters fit together.',
    '자음과 모음을 눌러 보세요. 글자가 만들어지는 원리가 바로 보입니다.',
  ),
  free: L('အခမဲ့သင်ခန်းစာ ဆက်လေ့လာရန်', 'Continue with the free lesson', '무료 강의로 이어서 배우기'),
  path: L('ကိုရီးယားစာ၊ အက္ခရာမှ စာမေးပွဲအထိ', 'Korean, from the alphabet to the exam', '한국어, 한글부터 시험까지'),
  lessons: L('သင်ခန်းစာ စီစဉ်ထား', 'lessons planned', '강 예정'),
  study: L('ဖုန်းတစ်လုံးနှင့် အင်တာနက်နှေးလျှင်လည်း လေ့လာနိုင်ရန်', 'Made for a phone and a slow connection', '휴대폰 하나, 느린 인터넷에서도'),
  minutes: L('မိနစ်', 'min', '분'),
  guide: L('စာမေးပွဲလမ်းညွှန်', 'Exam guide', '시험 안내'),
  checked: L('နောက်ဆုံး စစ်ဆေးသည့်ရက်', 'Last checked', '마지막 확인일'),
  safe: L('မဝယ်မီ သိထားရန်', 'Know before you buy', '구매 전에 알아두세요'),
  start: L('ကိုရီးယားစာလုံး တစ်လုံးမှ စတင်ပါ', 'Start with one Korean letter', '한글 한 글자부터 시작하세요'),
  startBody: L('အခမဲ့ ဖြစ်သည်။ အကောင့် မလိုပါ။', 'Free, with no account needed.', '무료이고 가입할 필요도 없습니다.'),
  open: L('အခမဲ့သင်ခန်းစာ ဖွင့်ရန်', 'Open the free lesson', '무료 강의 열기'),
  check: L('အဆင့်စစ်ရန်', 'Check your level', '수준 확인하기'),
}

const PATH = ['korean-basics', 'topik-1', 'eps-topik']

const STUDY_PLANS = [
  {
    id: 'minutes',
    title: L('သင်ခန်းစာတို', 'Short lessons', '짧은 강의'),
    body: L('တစ်ခုလျှင် ၁၀ မိနစ်ခန့် ဖြစ်အောင် ခွဲထားမည်။', 'Each lesson will be about 10 minutes.', '강의 하나를 10분 정도로 나눕니다.'),
  },
  {
    id: 'data',
    title: L('ဒေတာ အသုံးပြုမှု ဖော်ပြခြင်း', 'Data use shown', '데이터 용량 표시'),
    body: L('မကြည့်မီ ဒေတာ မည်မျှကုန်မည်ကို ပြမည်။', 'You will see the data cost before you play.', '재생 전에 데이터 사용량을 보여 줍니다.'),
  },
  {
    id: 'resume',
    title: L('ရပ်ခဲ့သည့်နေရာမှ ဆက်ကြည့်ခြင်း', 'Continue where you stopped', '이어보기'),
    body: L('မီးပျက် သို့မဟုတ် လိုင်းကျလျှင်လည်း နေရာကို မှတ်ထားမည်။', 'Your place will be kept through power cuts and lost connections.', '정전되거나 연결이 끊겨도 위치를 기억합니다.'),
  },
]

export default function HomePage() {
  const { t, n } = useLang()
  const measures = {
    minutes: (
      <>
        <b>{n(LESSON_MINUTES)}</b> {t(TEXT.minutes)}
      </>
    ),
    data: (
      <>
        <b>{n(LESSON_MB_360P)}</b> MB
      </>
    ),
    resume: (
      <>
        <b>{'04:12'}</b>
        <i className="resume" />
      </>
    ),
  }
  return (
    <>
      <Stage />

      <section className="wrap section">
        <h2>{t(TEXT.exams)}</h2>
        <div className="exam-grid">
          {EXAMS.map((exam) => (
            <a key={exam.id} href={`#/courses?exam=${exam.id}`} className={`exam tone-${exam.id}`}>
              <span className="exam__head">
                <strong>{t(exam.name)}</strong>
                <span className="exam__note">{t(exam.note)}</span>
              </span>
              <ExamArt exam={exam.id} />
              <span className="exam__courses">
                {COURSES.filter((course) => course.exam === exam.id).map((course) => (
                  <span key={course.slug}>{t(course.title)}</span>
                ))}
              </span>
              <span className="exam__go">
                {t(TEXT.view)} <Icon name="arrow" size={18} />
              </span>
            </a>
          ))}
        </div>
      </section>

      <section className="tint">
        <div className="wrap section">
          <div className="section__head">
            <h2>{t(TEXT.courses)}</h2>
            <a className="text-link" href="#/courses">
              {t(TEXT.all)} <Icon name="arrow" size={18} />
            </a>
          </div>
          <div className="shelf" tabIndex={0} role="group" aria-label={t(TEXT.courses)}>
            {COURSES.map((course) => (
              <CourseCard key={course.slug} course={course} />
            ))}
          </div>
        </div>
      </section>

      <StudySet />

      <section className="wrap section">
        <div className="section__intro">
          <h2>{t(TEXT.teachers)}</h2>
          <p>{t(TEXT.teachersBody)}</p>
        </div>
        <TeacherList />
      </section>

      <section className="tint">
        <div className="wrap section try">
          <div>
            <h2>{t(TEXT.try)}</h2>
            <p className="lead">{t(TEXT.tryBody)}</p>
            <a className="button" href="#/free">
              {t(TEXT.free)}
            </a>
          </div>
          <SyllableBuilder />
        </div>
      </section>

      <section className="wrap section">
        <h2>{t(TEXT.path)}</h2>
        <ol className="path">
          {PATH.map((slug) => {
            const course = findCourse(slug)
            return (
              <li key={slug}>
                <a href={`#/course/${slug}`}>
                  <span className="path__mark" lang="ko" aria-hidden="true">
                    {course.letter}
                  </span>
                  <strong>{t(course.title)}</strong>
                  <span>{t(course.summary)}</span>
                  <span className="path__count">
                    {n(countLessons(course))} {t(TEXT.lessons)}
                    <Icon name="arrow" size={17} />
                  </span>
                </a>
              </li>
            )
          })}
        </ol>
      </section>

      <section className="wrap">
        <div className="night">
          <h2>{t(TEXT.study)}</h2>
          <div className="plan-grid">
            {STUDY_PLANS.map((plan) => (
              <div key={plan.id}>
                <p className="measure" aria-hidden="true">
                  {measures[plan.id]}
                </p>
                <h3>{t(plan.title)}</h3>
                <p>{t(plan.body)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap section two-col">
        <div>
          <h2>{t(TEXT.guide)}</h2>
          <ul className="link-list">
            {EXAM_GUIDES.map((guide) => (
              <li key={guide.id} className={`tone-${guide.exam}`}>
                <a href={`#/exams/${guide.id}`}>
                  <span>
                    <strong>{guide.name}</strong>
                    <span>{t(guide.about)}</span>
                  </span>
                  <Icon name="arrow" size={18} />
                </a>
              </li>
            ))}
          </ul>
          <p className="small">
            {t(TEXT.checked)}: {CHECKED_ON}
          </p>
        </div>
        <div>
          <h2>{t(TEXT.safe)}</h2>
          <RefundTable />
        </div>
      </section>

      <section className="wrap closing">
        <div className="closing__box">
          <div>
            <h2>{t(TEXT.start)}</h2>
            <p>{t(TEXT.startBody)}</p>
          </div>
          <div className="closing__actions">
            <a className="button" href="#/free">
              <Icon name="play" size={18} />
              {t(TEXT.open)}
            </a>
            <a className="button button--white" href="#/level-test">
              {t(TEXT.check)}
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
