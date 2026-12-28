import { SHARED, categoryName } from '../data/catalogue'
import { L, useLang } from '../lib/lang'
import Facts from './Facts'
import TeacherPhoto from './TeacherPhoto'

const TEXT = { title: L('ဆရာများ', 'Teachers', '선생님') }

/** Choosing a teacher opens that teacher's curriculum. */
export default function TeacherRow({ teachers }) {
  const { t } = useLang()
  if (teachers.length === 0) return null
  return (
    <section className="teacher-row" aria-labelledby="teacher-row">
      <h2 id="teacher-row">{t(TEXT.title)}</h2>
      <ul>
        {teachers.map((teacher) => (
          <li key={teacher.slug}>
            <a href={`#/courses/teacher/${teacher.slug}`}>
              <TeacherPhoto teacher={teacher} />
              <span>
                <strong>{t(teacher.name)}</strong>
                <small>
                  <Facts items={[t(categoryName(teacher.exam)), teacher.sample && t(SHARED.sample)]} />
                </small>
                <small>{t(teacher.headline)}</small>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
