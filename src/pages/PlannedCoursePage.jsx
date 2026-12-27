import { useEffect } from 'react'
import ExamArt from '../study/ExamArt'
import Icon from '../study/Icons'
import RefundTable from '../study/RefundTable'
import {
  LESSON_MB_360P,
  LESSON_MINUTES,
  countLessons,
  findCourse,
  findExam,
  findLevel,
} from '../data/courses'
import { CHECKED_ON, EXAM_GUIDES } from '../data/info'
import { SHARED } from '../data/catalogue'
import { ACCOUNTS, useApi, useSession } from '../lib/account'
import { useCourseList } from '../lib/courseList'
import { L, useLang } from '../lib/lang'
import CoursePage from './CoursePage'

const TEXT = {
  level: L('အဆင့်', 'Level', '수준'),
  size: L('သင်ခန်းစာ', 'Lessons', '강의 수'),
  count: L('ခု', 'planned', '강 예정'),
  length: L('သင်ခန်းစာတစ်ခု ကြာချိန်', 'Each lesson', '강의당 길이'),
  minutes: L('မိနစ်ခန့်', 'min approx.', '분 내외'),
  minute: L('မိနစ်', 'min', '분'),
  taught: L('ရှင်းပြမယ့်ဘာသာ', 'Taught in', '설명 언어'),
  burmese: L('မြန်မာ', 'Burmese', '미얀마어'),
  period: L('ကြည့်ရှုနိုင်တဲ့ကာလ', 'Access period', '수강 기간'),
  book: L('စာအုပ်', 'Textbook', '교재'),
  price: L('ဈေးနှုန်း', 'Price', '가격'),
  pending: L('မသတ်မှတ်ရသေးပါ', 'Not set yet', '미정'),
  closed: L('စာရင်းမဖွင့်သေးပါ', 'Enrolment is not open', '아직 수강 신청을 받지 않습니다'),
  free: L('အခမဲ့သင်ခန်းစာ စမ်းကြည့်ရန်', 'Try the free lesson', '무료 강의 해 보기'),
  fit: L('ဒီသင်တန်းနဲ့ သင့်တော်သူ', 'Who it is for', '이런 분께 맞습니다'),
  notFit: L('မသင့်တော်သူ', 'Who it is not for', '이런 분께는 맞지 않습니다'),
  lessons: L('သင်ခန်းစာ အစီအစဉ်', 'Lesson plan', '강의 목차'),
  dataNote: L(
    '360p နဲ့ ကြည့်ရင် သင်ခန်းစာတစ်ခုအတွက် ခန့်မှန်းဒေတာ',
    'Estimated data for one lesson at 360p',
    '360p로 볼 때 강의 하나의 예상 데이터',
  ),
  preview: L('အခမဲ့ ဖြစ်ပါမယ်', 'Will be free', '무료 공개 예정'),
  teacher: L('ဆရာ', 'Teacher', '선생님'),
  teacherBody: L(
    'ဆရာ ရွေးချယ်နေတုန်းပါ။ အရည်အချင်းကို စစ်ဆေးပြီးမှ ဖော်ပြပါမယ်။',
    'We are still choosing a teacher. Their qualifications will be checked before we publish them.',
    '선생님을 섭외하고 있습니다. 자격을 확인한 뒤 공개합니다.',
  ),
  exam: L('စာမေးပွဲ အချက်အလက်', 'Exam facts', '시험 정보'),
  official: L('တရားဝင် ဝဘ်ဆိုက်', 'Official site', '공식 사이트'),
  checked: L('နောက်ဆုံး စစ်ဆေးတဲ့ရက်', 'Last checked', '마지막 확인일'),
  refund: L('ငွေပြန်အမ်းခြင်း', 'Refunds', '환불'),
}

// Which exam guide belongs on which course page.
const GUIDE_BY_COURSE = { 'eps-topik': 'eps', 'korean-basics': 'topik', 'topik-1': 'topik' }

/**
 * A course that is planned but not open. Once it is on the site, here or under another address,
 * the same link shows the real page.
 */
export default function PlannedCoursePage({ slug }) {
  const { t } = useLang()
  const course = findCourse(slug)
  const session = useSession()
  const list = useCourseList()
  // Staff can open a course that is not on the site yet, and a buyer one that is no longer sold.
  const own = useApi(session.user ? `/courses/${slug}` : null, session.user?.id)
  const listed = (at) => list.courses.some((item) => item.slug === at && !item.planned)
  const moved = !own.data && !listed(slug) && listed(course.openAs)

  useEffect(() => {
    if (moved) window.location.replace(`#/courses/${course.openAs}`)
  }, [moved, course])

  if (own.data || listed(slug)) return <CoursePage slug={slug} />
  const waiting = !list.ready || moved || (ACCOUNTS && !session.ready) || (session.user && !own.error)
  return (
    <div className="study">
      {waiting ? (
        <div className="wrap page">
          <h1>{t(SHARED.loading)}</h1>
        </div>
      ) : (
        <Plan course={course} />
      )}
    </div>
  )
}

function Plan({ course }) {
  const { t, n } = useLang()
  const lessons = course.units.flatMap((unit) => unit.lessons)
  const guideId = GUIDE_BY_COURSE[course.slug] ?? course.exam
  const guide = EXAM_GUIDES.find((item) => item.id === guideId)
  const facts = [
    [TEXT.level, t(findLevel(course.level).name)],
    [TEXT.size, `${n(countLessons(course))} ${t(TEXT.count)}`],
    [TEXT.length, `${n(LESSON_MINUTES)} ${t(TEXT.minutes)}`],
    [TEXT.taught, t(TEXT.burmese)],
    [TEXT.period, t(TEXT.pending)],
    [TEXT.book, t(TEXT.pending)],
    [TEXT.price, t(TEXT.pending)],
  ]

  return (
    <div className={`wrap page detail tone-${course.exam}`}>
      <div className="detail__intro">
        <div>
          <a className="text-link" href={`#/courses?exam=${course.exam}`}>
            <Icon name="back" size={18} />
            {t(findExam(course.exam).name)}
          </a>
          <h1>{t(course.title)}</h1>
          <p className="lead">{t(course.summary)}</p>
        </div>
        <ExamArt exam={course.exam} letter={course.letter} />
      </div>

      <aside className="summary">
        <dl>
          {facts.map(([label, value]) => (
            <div key={label.en}>
              <dt>{t(label)}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <p className="summary__closed">{t(TEXT.closed)}</p>
        {course.exam === 'korean' && (
          <a className="button" href="#/free">
            <Icon name="play" />
            {t(TEXT.free)}
          </a>
        )}
      </aside>

      <div className="detail__body">
        <section className="fit">
          <div>
            <h2>
              <Icon name="check" /> {t(TEXT.fit)}
            </h2>
            <p>{t(course.goodFor)}</p>
          </div>
          <div>
            <h2>
              <Icon name="close" /> {t(TEXT.notFit)}
            </h2>
            <p>{t(course.notFor)}</p>
          </div>
        </section>

        <section>
          <h2>{t(TEXT.lessons)}</h2>
          <p className="small">
            {t(TEXT.dataNote)}: {n(LESSON_MB_360P)} MB
          </p>
          {course.units.map((unit) => (
            <div key={unit.title.en} className="unit">
              <h3>{t(unit.title)}</h3>
              <ol>
                {unit.lessons.map((item) => (
                  <li key={item.title.en}>
                    <b aria-hidden="true">{n(lessons.indexOf(item) + 1)}</b>
                    <span>{t(item.title)}</span>
                    <small>
                      {n(LESSON_MINUTES)} {t(TEXT.minute)}
                    </small>
                    {item.preview && <em>{t(TEXT.preview)}</em>}
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </section>

        <section className="surface">
          <h2>{t(TEXT.teacher)}</h2>
          <p>{t(TEXT.teacherBody)}</p>
        </section>

        <section>
          <h2>
            {t(TEXT.exam)}: {guide.name}
          </h2>
          <ul className="facts">
            {guide.facts.map((fact) => (
              <li key={fact.en}>{t(fact)}</li>
            ))}
          </ul>
          <a className="text-link" href={guide.link} target="_blank" rel="noreferrer">
            {t(TEXT.official)} <Icon name="external" size={16} />
          </a>
          <p className="small">
            {t(TEXT.checked)}: {CHECKED_ON}
          </p>
        </section>

        <section>
          <h2>{t(TEXT.refund)}</h2>
          <RefundTable />
        </section>
      </div>
    </div>
  )
}
