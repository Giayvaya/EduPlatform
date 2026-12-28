import { ErrorNote } from '../account/Form'
import Facts from '../components/Facts'
import LessonPlayer from '../components/LessonPlayer'
import PageBand, { PageParts } from '../components/PageBand'
import TeacherPhoto from '../components/TeacherPhoto'
import { DIFFICULTY_NAMES } from '../data/coursesData'
import { SHARED, categoryName, priceOf, waitingError, waitingTitle } from '../data/catalogue'
import { useApi } from '../lib/account'
import { L, fill, useLang } from '../lib/lang'
import Icon from '../study/Icons'
import './catalogue.css'

const TEXT = {
  taster: L('အခမဲ့သင်ခန်းစာ', 'Free lesson', '맛보기 강의'),
  tasterNote: L('အကောင့်မလိုဘဲ အခုပဲ ကြည့်လို့ရပါတယ်။', 'Watch it now. No account needed.', '가입하지 않아도 바로 들을 수 있습니다.'),
  openTaster: L('ဉာဏ်စမ်းပါ ဖြေကြည့်ရန်', 'Watch and take the quiz', '퀴즈까지 풀어 보기'),
  curriculum: L('သင်ရိုးအစီအစဉ်', 'Curriculum', '커리큘럼'),
  order: L('အဆင့် ၁ ကနေ စပြီး အစဉ်အတိုင်း လေ့လာပါ။', 'Start with step 1 and work through in order.', '1단계부터 순서대로 들으세요.'),
  step: L('အဆင့် {count}', 'Step {count}', '{count}단계'),
  about: L('ဆရာအကြောင်း', 'About the teacher', '선생님 소개'),
  parts: L('ဒီစာမျက်နှာမှာ ပါတာတွေ', 'On this page', '이 페이지의 내용'),
}

export default function TeacherPage({ slug }) {
  const { t } = useLang()
  const page = useApi(`/teachers/${slug}`)
  if (page.data) {
    return (
      <div className="study">
        <Teacher {...page.data} />
      </div>
    )
  }
  return (
    <div className="study">
      <div className="wrap page">
        <a className="text-link" href="#/courses">
          <Icon name="back" size={18} />
          {t(SHARED.courses)}
        </a>
        <h1>{t(waitingTitle(page.error))}</h1>
        <ErrorNote error={waitingError(page.error)} />
      </div>
    </div>
  )
}

function Teacher({ teacher, stages, courses, taster, hidden }) {
  const { t, n } = useLang()
  const about = t(teacher.about)
  const parts = [
    taster && { id: 'taster', name: t(TEXT.taster) },
    { id: 'curriculum', name: t(TEXT.curriculum) },
    about && { id: 'about', name: t(TEXT.about) },
  ].filter(Boolean)
  return (
    <>
      <PageBand back={{ href: '#/courses', name: t(SHARED.courses) }} side={<TeacherPhoto teacher={teacher} />} tall>
        <p className="tags">
          <span className="pill">{t(categoryName(teacher.exam))}</span>
          {teacher.sample && <span className="pill pill--first">{t(SHARED.sample)}</span>}
        </p>
        <p className="band__line">{t(teacher.headline)}</p>
        <h1>{t(teacher.name)}</h1>
        <PageParts label={t(TEXT.parts)} parts={parts} />
      </PageBand>

      <div className="wrap page teacher-page">
        {hidden && <p className="empty">{t(SHARED.hidden)}</p>}
        {(taster || about) && (
          <div className={taster && about ? 'teacher-page__top' : ''}>
            {taster && (
              <section id="taster">
                <h2>{t(TEXT.taster)}</h2>
                <LessonPlayer lesson={taster} />
                <div className="teacher-page__taster">
                  <p>
                    <strong>{t(taster.title)}</strong>
                    <span className="small">{t(TEXT.tasterNote)}</span>
                  </p>
                  <a className="text-link" href={`#/lesson/${taster.id}`}>
                    {t(TEXT.openTaster)}
                    <Icon name="arrow" size={18} />
                  </a>
                </div>
              </section>
            )}
            {about && (
              <section id="about">
                <h2>{t(TEXT.about)}</h2>
                <p className="pre">{about}</p>
              </section>
            )}
          </div>
        )}

        <section id="curriculum" className="curriculum">
          <h2>{t(TEXT.curriculum)}</h2>
          <p>{t(TEXT.order)}</p>
          <ol>
            {stages.map((stage, index) => {
              const own = courses.filter((course) => course.stageId === stage.id)
              return (
                <li key={stage.id} className={own.length ? '' : 'curriculum__later'}>
                  <p className="curriculum__step">{fill(t(TEXT.step), { count: n(index + 1) })}</p>
                  <div>
                    <h3>{t(stage.name)}</h3>
                    {t(stage.note) && <p className="small">{t(stage.note)}</p>}
                  </div>
                  <div className="curriculum__courses">
                    {own.length === 0 && <p className="curriculum__soon">{t(SHARED.soon)}</p>}
                    {own.map((course) => (
                      <a key={course.slug} className="curriculum__course" href={`#/courses/${course.slug}`}>
                        <strong>{t(course.title)}</strong>
                        <span className="small">
                          <Facts items={[t(DIFFICULTY_NAMES[course.level]), fill(t(SHARED.lessons), { count: n(course.lessons) }), priceOf(course.price, { t, n })]} />
                        </span>
                        <Icon name="arrow" size={18} />
                      </a>
                    ))}
                  </div>
                </li>
              )
            })}
          </ol>
        </section>
      </div>
    </>
  )
}
