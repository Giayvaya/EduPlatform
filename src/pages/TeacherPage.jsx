import { Loaded } from '../account/Form'
import LessonPlayer from '../components/LessonPlayer'
import TeacherPhoto from '../components/TeacherPhoto'
import { DIFFICULTY_NAMES } from '../data/coursesData'
import { SHARED, categoryName, waitingTitle } from '../data/catalogue'
import { useApi } from '../lib/account'
import { L, fill, useLang } from '../lib/lang'
import Icon from '../study/Icons'
import './catalogue.css'

const TEXT = {
  taster: L('နမူနာသင်ခန်းစာ', 'Free lesson', '맛보기 강의'),
  curriculum: L('သင်ရိုးအစီအစဉ်', 'Curriculum', '커리큘럼'),
  order: L('အဆင့် ၁ ကနေ စပြီး အစဉ်အတိုင်း လေ့လာပါ။', 'Start at step 1 and follow the order.', '1단계부터 순서대로 들으세요.'),
  step: L('အဆင့် {count}', 'Step {count}', '{count}단계'),
  about: L('ဆရာအကြောင်း', 'About the teacher', '선생님 소개'),
}

export default function TeacherPage({ slug }) {
  const { t } = useLang()
  const page = useApi(`/teachers/${slug}`)
  return (
    <div className="study">
      <div className="wrap page">
        <a className="text-link" href="#/courses">
          <Icon name="back" size={18} />
          {t(SHARED.courses)}
        </a>
        {!page.data && <h1>{t(waitingTitle(page.error))}</h1>}
        {(page.data || (page.error && page.error.code !== 'not_found')) && <Loaded from={page}>{(data) => <Teacher {...data} />}</Loaded>}
      </div>
    </div>
  )
}

function Teacher({ teacher, stages, courses, taster, hidden }) {
  const { t, n } = useLang()
  return (
    <>
      {hidden && <p className="empty">{t(SHARED.hidden)}</p>}
      <div className={`teacher-top ${taster ? 'teacher-top--video' : ''}`}>
        <div>
          <div className="teacher-top__name">
            <TeacherPhoto teacher={teacher} />
            <div>
              <p className="teacher-top__tags">
                <span className="pill">{t(categoryName(teacher.exam))}</span>
                {teacher.sample && <span className="pill pill--first">{t(SHARED.sample)}</span>}
              </p>
              <h1>{t(teacher.name)}</h1>
            </div>
          </div>
          <p className="lead">{t(teacher.headline)}</p>
          {t(teacher.about) && (
            <>
              <h2>{t(TEXT.about)}</h2>
              <p className="pre">{t(teacher.about)}</p>
            </>
          )}
        </div>
        {taster && (
          <section>
            <h2>{t(TEXT.taster)}</h2>
            <LessonPlayer lesson={taster} />
            <p className="small">{t(taster.title)}</p>
          </section>
        )}
      </div>

      <section className="curriculum">
        <h2>{t(TEXT.curriculum)}</h2>
        <p>{t(TEXT.order)}</p>
        <ol>
          {stages.map((stage, index) => {
            const own = courses.filter((course) => course.stageId === stage.id)
            return (
              <li key={stage.id} className={own.length ? '' : 'curriculum__later'}>
                <p className="curriculum__step">{fill(t(TEXT.step), { count: n(index + 1) })}</p>
                <h3>{t(stage.name)}</h3>
                {t(stage.note) && <p className="small">{t(stage.note)}</p>}
                {own.length === 0 && <p className="curriculum__soon">{t(SHARED.soon)}</p>}
                {own.map((course) => (
                  <a key={course.slug} className="curriculum__course" href={`#/courses/${course.slug}`}>
                    <strong>{t(course.title)}</strong>
                    <span className="small">
                      {[t(DIFFICULTY_NAMES[course.level]), fill(t(SHARED.lessons), { count: n(course.lessons) })].join(' · ')}
                    </span>
                    <Icon name="arrow" size={18} />
                  </a>
                ))}
              </li>
            )
          })}
        </ol>
      </section>
    </>
  )
}
